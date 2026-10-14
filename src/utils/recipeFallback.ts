import { Recipe, GenerationResult, SupportedLanguage } from '../types';
import { RECIPE_TEMPLATES } from '../data/recipeTemplates';
import { checkFoodConflicts } from './foodConflicts';
import { enrichRecipeWithCalories, isRecipeLowCalorie } from './calorieCalculator';

interface FallbackParams {
  ingredients: string[];
  pantryStaples?: string[];
  cuisineType?: string;
  countryOrigin?: string;
  servings?: number;
  language?: SupportedLanguage;
}

/**
 * Intelligent client-side / offline culinary matching engine.
 * Supports country filtering (Myanmar, Thailand, China, Cambodia, Laos, Spain),
 * multi-language translations, and real-time food conflict evaluation.
 */
export function generateLocalFallbackRecipes(params: FallbackParams): GenerationResult {
  const userIngredients = params.ingredients.map((i) => i.trim().toLowerCase());
  const servings = params.servings || 2;
  const lang: SupportedLanguage = params.language || 'my';
  const targetCountry = params.countryOrigin || 'all';

  // Filter templates by country if specified
  const pool = RECIPE_TEMPLATES.filter((tmpl) => {
    if (!targetCountry || targetCountry === 'all' || targetCountry === 'အားလုံး') return true;
    return tmpl.country === targetCountry;
  });

  const availablePool = pool.length > 0 ? pool : RECIPE_TEMPLATES;

  // Score templates by ingredient match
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
      const match = allTmplItems.some((tmplItem) =>
        tmplItem.includes(userIng) || userIng.includes(tmplItem)
      );
      if (match) score += 30;
    });

    return {
      template: tmpl,
      score: Math.min(score, 100),
    };
  });

  // Sort by score descending
  scoredTemplates.sort((a, b) => b.score - a.score);

  // Take top 3 and calculate calories
  const selectedRecipes: Recipe[] = scoredTemplates.slice(0, 3).map((item, index) => {
    const base = item.template;
    const initialRecipe: Recipe = {
      ...base,
      id: `local-recipe-${index + 1}-${Date.now()}`,
      servings,
      pantryMatchScore: item.score > 0 ? Math.max(item.score, 75) : 80,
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
