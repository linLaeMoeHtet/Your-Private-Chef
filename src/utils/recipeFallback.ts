import { Recipe, GenerationResult, SupportedLanguage } from '../types';
import { RECIPE_TEMPLATES } from '../data/recipeTemplates';
import {
  getGuidedDishes,
  findMatchingGuidedDishes,
  GuidedCountryId,
  GuidedStyleId,
  GuidedPersonaId,
} from '../data/guidedRecipes';
import { checkFoodConflicts } from './foodConflicts';
import { enrichRecipeWithCalories, isRecipeLowCalorie } from './calorieCalculator';

interface FallbackParams {
  ingredients: string[];
  pantryStaples?: string[];
  cuisineType?: string;
  countryOrigin?: string;
  servings?: number;
  language?: SupportedLanguage;
  cookingPersona?: 'student' | 'homemaker';
}

function resolveGuidedStyle(cuisineType?: string): GuidedStyleId | null {
  if (!cuisineType) return null;
  const lower = cuisineType.toLowerCase();
  if (lower.includes('အကြော်') || lower.includes('fry') || lower.includes('crispy')) return 'fry';
  if (lower.includes('အပြုတ်') || lower.includes('ဟင်းချို') || lower.includes('soup') || lower.includes('broth')) return 'soup';
  if (lower.includes('အသုပ်') || lower.includes('salad')) return 'salad';
  if (lower.includes('curry') || lower.includes('ဟင်း') || lower.includes('braise')) return 'curry';
  return null;
}

const VALID_COUNTRIES: GuidedCountryId[] = ['my', 'th', 'zh', 'km', 'lo', 'es'];

/**
 * Intelligent client-side / offline culinary matching engine.
 * Supports country filtering (Myanmar, Thailand, China, Cambodia, Laos, Spain),
 * cooking style & student/homemaker persona matching, multi-language translations,
 * and real-time food conflict evaluation.
 */
export function generateLocalFallbackRecipes(params: FallbackParams): GenerationResult {
  const userIngredients = params.ingredients.map((i) => i.trim().toLowerCase());
  const servings = params.servings || (params.cookingPersona === 'student' ? 1 : 2);
  const lang: SupportedLanguage = params.language || 'my';
  const targetCountry = params.countryOrigin || 'all';
  const guidedStyle = resolveGuidedStyle(params.cuisineType);
  const persona: GuidedPersonaId = params.cookingPersona === 'student' ? 'student' : 'homemaker';

  // Combine matched multi-language guided dishes + templates
  const smartGuidedMatches = findMatchingGuidedDishes({
    ingredients: params.ingredients,
    countryId: targetCountry,
    styleId: guidedStyle,
    personaId: params.cookingPersona ? persona : null,
    limit: 6,
  });

  let basePool: Recipe[] = [...smartGuidedMatches, ...RECIPE_TEMPLATES];
  if (VALID_COUNTRIES.includes(targetCountry as GuidedCountryId) && guidedStyle) {
    const guidedMatches = getGuidedDishes(targetCountry as GuidedCountryId, guidedStyle, persona);
    basePool = [...smartGuidedMatches, ...guidedMatches, ...RECIPE_TEMPLATES];
  }

  // Filter templates by country if specified
  const pool = basePool.filter((tmpl) => {
    if (!targetCountry || targetCountry === 'all' || targetCountry === 'အားလုံး') return true;
    return tmpl.country === targetCountry;
  });

  const availablePool = pool.length > 0 ? pool : basePool;

  // Score templates by ingredient match, style match, and persona match
  const scoredTemplates = availablePool.map((tmpl) => {
    let score = 0;
    const allTmplItems = [
      ...tmpl.mainIngredientsUsed.map((m) => m.toLowerCase()),
      ...tmpl.ingredients.map((i) => i.itemMy.toLowerCase()),
      ...tmpl.ingredients.map((i) => i.itemEn.toLowerCase()),
      tmpl.titleMy.toLowerCase(),
      tmpl.titleEn.toLowerCase(),
      (tmpl.titleNative || '').toLowerCase(),
    ];

    userIngredients.forEach((userIng) => {
      const match = allTmplItems.some(
        (tmplItem) => tmplItem.includes(userIng) || userIng.includes(tmplItem)
      );
      if (match) score += 30;
    });

    if (guidedStyle) {
      const tmplStyle = resolveGuidedStyle(`${tmpl.category} ${tmpl.categoryEn || ''}`);
      if (tmplStyle === guidedStyle) {
        score += 20;
      }
    }

    if (params.cookingPersona === 'student' && tmpl.prepTimeMinutes + tmpl.cookTimeMinutes <= 22) {
      score += 10;
    }

    if (tmpl.steps?.[0]?.translations?.th && tmpl.steps?.[0]?.translations?.es) {
      score += 15;
    }

    return {
      template: tmpl,
      score: Math.min(score, 100),
    };
  });

  // Sort by score descending
  scoredTemplates.sort((a, b) => b.score - a.score);

  // Take top 3 unique titles and calculate calories
  const picked: { template: Recipe; score: number }[] = [];
  const seenTitles = new Set<string>();
  for (const item of scoredTemplates) {
    if (!seenTitles.has(item.template.titleMy)) {
      seenTitles.add(item.template.titleMy);
      picked.push(item);
      if (picked.length >= 3) break;
    }
  }

  const selectedRecipes: Recipe[] = picked.map((item, index) => {
    const base = item.template;
    const initialRecipe: Recipe = {
      ...base,
      id: `local-recipe-${index + 1}-${Date.now()}`,
      generatedLanguage: base.steps?.[0]?.translations?.[lang] ? lang : undefined,
      servings,
      pantryMatchScore: item.score > 0 ? Math.max(item.score, 78) : 82,
    };
    return enrichRecipeWithCalories(initialRecipe);
  });

  const lowCalorieRecipes = selectedRecipes.filter((r) => isRecipeLowCalorie(r));

  // Check food conflicts
  const foodConflictWarnings = checkFoodConflicts(params.ingredients, lang);

  const primaryIngredient = userIngredients[0] || 'ingredients';
  const summaries: Record<SupportedLanguage, string> = {
    my: `မီးဖိုချောင်ရှိ ${primaryIngredient} နှင့် အခြေခံပစ္စည်းများကို အခြေခံ၍ စားဖိုမှူးမှ စိစစ်ထားသော အရသာရှိပြီး လက်တွေ့ကျသည့် နိုင်ငံတကာ/မြန်မာ ဟင်းချက်နည်းများကို ရွေးချယ်ဖန်တီးပေးထားပါသည်။`,
    en: `Master Chef formulated authentic recipes based on your kitchen's ${primaryIngredient} and pantry staples.`,
    th: `เชฟได้คัดสรรสูตรอาหารรสเลิศตามวัตถุดิบ ${primaryIngredient} และเครื่องปรุงในครัวของคุณ`,
    zh: `大厨已为您用现有食材 ${primaryIngredient} 与常备调料精心配制了地道可口的分步特色食谱。`,
    km: `មេចុងភៅបានជ្រើសរើសរូបមន្តឆ្ងាញ់ៗដោយផ្អែកលើ ${primaryIngredient} និងគ្រឿងផ្សំក្នុងផ្ទះបាយរបស់អ្នក។`,
    lo: `ພໍ່ຄົວໄດ້ຄັດເລືອກສູດອາຫານແຊບໆຕາມວັດຖຸດິບ ${primaryIngredient} ແລະເຄື່ອງປຸງໃນເຮືອນຄົວຂອງທ່ານ.`,
    es: `El Chef ha formulado estas exquisitas recetas tradicionales basadas en ${primaryIngredient} y los ingredientes de tu cocina.`,
  };

  return {
    generatedLanguage: lang,
    detectedIngredients: userIngredients.map((ing) => ({
      nameMy: ing,
      nameEn: ing,
      category: 'Main Ingredient',
      freshnessOrState: 'Ready to cook',
    })),
    kitchenSummary: summaries[lang] || summaries['my'],
    foodConflictWarnings: foodConflictWarnings.length > 0 ? foodConflictWarnings : undefined,
    recipes: selectedRecipes,
    lowCalorieRecipes: lowCalorieRecipes.length > 0 ? lowCalorieRecipes : undefined,
  };
}
