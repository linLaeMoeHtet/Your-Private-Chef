import { Recipe, NutritionInfo, IngredientCalorieDetail, SupportedLanguage } from '../types';

/**
 * Ingredient calorie estimates (per typical recipe quantity/100g)
 * calibrated for Myanmar and Asian home cooking.
 */
interface IngredientCalorieRef {
  keywords: string[];
  baseKcal: number;
  protein: number;
  carbs: number;
  fat: number;
}

const INGREDIENT_DB: IngredientCalorieRef[] = [
  // Meats & Seafood
  { keywords: ['ကြက်သား', 'ကြက်ရင်အုံ', 'chicken', 'chicken breast'], baseKcal: 165, protein: 31, carbs: 0, fat: 3.6 },
  { keywords: ['ဝက်သား', 'ဝက်သုံးထပ်သား', 'pork', 'pork belly', 'pork loin'], baseKcal: 242, protein: 25, carbs: 0, fat: 16 },
  { keywords: ['အမဲသား', 'beef', 'beef slice'], baseKcal: 250, protein: 26, carbs: 0, fat: 17 },
  { keywords: ['ငါး', 'ငါးဖယ်', 'ငါးသလောက်', 'ငါးကြင်း', 'fish', 'fish fillet'], baseKcal: 120, protein: 22, carbs: 0, fat: 3 },
  { keywords: ['ပုစွန်', 'prawn', 'shrimp'], baseKcal: 99, protein: 24, carbs: 0.2, fat: 0.3 },
  { keywords: ['ကြက်ဥ', 'ဘဲဥ', 'egg', 'eggs'], baseKcal: 78, protein: 6, carbs: 0.6, fat: 5 },
  { keywords: ['တို့ဟူး', 'ပဲပြား', 'tofu', 'bean curd'], baseKcal: 76, protein: 8, carbs: 1.9, fat: 4.8 },

  // Vegetables & Herbs (Extremely healthy and low-calorie)
  { keywords: ['ကန်စွန်းရွက်', 'water spinach', 'morning glory'], baseKcal: 19, protein: 2.6, carbs: 3.1, fat: 0.2 },
  { keywords: ['ချဉ်ပေါင်', 'ချဉ်ပေါင်ရွက်', 'roselle', 'sour leaves'], baseKcal: 25, protein: 2, carbs: 4.5, fat: 0.3 },
  { keywords: ['ခရမ်းချဉ်သီး', 'tomato', 'tomatoes'], baseKcal: 18, protein: 0.9, carbs: 3.9, fat: 0.2 },
  { keywords: ['သခွားသီး', 'cucumber'], baseKcal: 15, protein: 0.7, carbs: 3.6, fat: 0.1 },
  { keywords: ['ဂေါ်ဖီ', 'ဂေါ်ဖီထုပ်', 'cabbage'], baseKcal: 25, protein: 1.3, carbs: 5.8, fat: 0.1 },
  { keywords: ['မုန်ညင်း', 'chinese cabbage', 'napa cabbage', 'bok choy'], baseKcal: 13, protein: 1.5, carbs: 2.2, fat: 0.2 },
  { keywords: ['အပ်မှို', 'မှို', 'mushroom', 'enoki'], baseKcal: 22, protein: 2.7, carbs: 3.3, fat: 0.3 },
  { keywords: ['ပဲသီး', 'ဗိုလ်စားပဲ', 'green beans', 'string beans'], baseKcal: 31, protein: 1.8, carbs: 7, fat: 0.2 },
  { keywords: ['ကြာစွယ်', 'lotus root'], baseKcal: 74, protein: 2.6, carbs: 17, fat: 0.1 },
  { keywords: ['ငရုတ်သီး', 'ငရုတ်သီးစိမ်း', 'chili', 'chilies'], baseKcal: 40, protein: 1.9, carbs: 8.8, fat: 0.4 },
  { keywords: ['နံနံပင်', 'ပင်စိမ်း', 'coriander', 'basil', 'mint'], baseKcal: 23, protein: 2.1, carbs: 3.7, fat: 0.5 },
  { keywords: ['ကြက်သွန်နီ', 'onion', 'shallot'], baseKcal: 40, protein: 1.1, carbs: 9.3, fat: 0.1 },
  { keywords: ['ကြက်သွန်ဖြူ', 'garlic'], baseKcal: 30, protein: 1.4, carbs: 6.6, fat: 0.1 },
  { keywords: ['ဂျင်း', 'ginger'], baseKcal: 20, protein: 0.5, carbs: 4.5, fat: 0.2 },

  // Staples & Carbs
  { keywords: ['အာလူး', 'potato', 'potatoes'], baseKcal: 87, protein: 1.9, carbs: 20, fat: 0.1 },
  { keywords: ['ပဲပြုတ်', 'ကုလားပဲ', 'chickpeas', 'boiled peas', 'lentils'], baseKcal: 120, protein: 8, carbs: 20, fat: 2 },
  { keywords: ['ဆန်', 'ထမင်း', 'rice', 'jasmine rice'], baseKcal: 130, protein: 2.7, carbs: 28, fat: 0.3 },
  { keywords: ['ခေါက်ဆွဲ', 'ကြာဇံ', 'noodles', 'glass noodles'], baseKcal: 138, protein: 4.5, carbs: 25, fat: 2 },

  // Oils & Sauces
  { keywords: ['ဆီ', 'ဟင်းချက်ဆီ', 'cooking oil', 'oil'], baseKcal: 120, protein: 0, carbs: 0, fat: 13.6 },
  { keywords: ['နှမ်းဆီ', 'sesame oil'], baseKcal: 80, protein: 0, carbs: 0, fat: 9 },
  { keywords: ['မာလာ', 'mala paste', 'mala'], baseKcal: 90, protein: 1.5, carbs: 6, fat: 7 },
  { keywords: ['ငံပြာရည်', 'fish sauce', 'soy sauce', 'ပဲငံပြာရည်'], baseKcal: 15, protein: 2, carbs: 1, fat: 0 },
];

/**
 * Parses numeric kcal from string like "320 kcal" or "480"
 */
export function parseKcalNumber(str?: string): number {
  if (!str) return 0;
  const match = String(str).match(/(\d+)/);
  return match ? parseInt(match[1], 10) : 0;
}

/**
 * Calculates or enriches recipe with comprehensive nutrition and calorie breakdown
 */
export function calculateRecipeNutrition(recipe: Partial<Recipe>, targetServings?: number): NutritionInfo {
  const servings = targetServings || recipe.servings || 2;
  const rawKcal = parseKcalNumber(recipe.estimatedCalories);

  // If already has enriched nutrition and servings match
  if (recipe.nutrition && (!targetServings || targetServings === recipe.servings)) {
    return recipe.nutrition;
  }

  // Calculate ingredient level breakdown
  const ingredients = recipe.ingredients || [];
  const ingredientBreakdown: IngredientCalorieDetail[] = [];
  let totalCalculatedKcal = 0;
  let totalProtein = 0;
  let totalCarbs = 0;
  let totalFat = 0;

  if (ingredients.length > 0) {
    ingredients.forEach((ing) => {
      const name = `${ing.itemMy} ${ing.itemEn || ''}`.toLowerCase();
      let matchedRef: IngredientCalorieRef | undefined;

      for (const item of INGREDIENT_DB) {
        if (item.keywords.some((k) => name.includes(k.toLowerCase()))) {
          matchedRef = item;
          break;
        }
      }

      // Default or matched estimate
      const itemKcal = matchedRef ? matchedRef.baseKcal : 45;
      const protein = matchedRef ? matchedRef.protein : 1.5;
      const carbs = matchedRef ? matchedRef.carbs : 4;
      const fat = matchedRef ? matchedRef.fat : 1;

      ingredientBreakdown.push({
        item: ing.itemMy,
        amount: ing.amount,
        calories: itemKcal,
      });

      totalCalculatedKcal += itemKcal;
      totalProtein += protein;
      totalCarbs += carbs;
      totalFat += fat;
    });
  }

  // If we have an existing estimatedCalories (e.g. 320 kcal), use it as benchmark per serving
  let caloriesPerServing = rawKcal > 0 ? rawKcal : Math.round(totalCalculatedKcal / Math.max(servings, 1));
  if (caloriesPerServing <= 0) caloriesPerServing = 280;

  const totalCalories = caloriesPerServing * servings;

  // Calorie Tier:
  // low: <= 350 kcal per serving
  // moderate: 351 - 550 kcal per serving
  // high: > 550 kcal per serving
  let calorieTier: 'low' | 'moderate' | 'high' = 'moderate';
  if (caloriesPerServing <= 350) {
    calorieTier = 'low';
  } else if (caloriesPerServing > 550) {
    calorieTier = 'high';
  }

  const calorieTag =
    calorieTier === 'low'
      ? 'ကယ်လိုရီနည်း (Low Calorie)'
      : calorieTier === 'moderate'
      ? 'ကယ်လိုရီ သင့်တင့် (Moderate)'
      : 'ကယ်လိုရီများ (High Calorie)';

  // Scale macros proportionally per serving
  const proteinGrams = Math.round(Math.max((totalProtein / servings) || (caloriesPerServing * 0.05), 8));
  const carbsGrams = Math.round(Math.max((totalCarbs / servings) || (caloriesPerServing * 0.1), 12));
  const fatGrams = Math.round(Math.max((totalFat / servings) || (caloriesPerServing * 0.03), 4));
  const fiberGrams = Math.round(Math.max((caloriesPerServing * 0.012), 2));

  return {
    caloriesPerServing,
    totalCalories,
    proteinGrams,
    carbsGrams,
    fatGrams,
    fiberGrams,
    calorieTier,
    calorieTag,
    ingredientBreakdown,
  };
}

/**
 * Checks if a recipe qualifies as low-calorie (<= 350 kcal per serving)
 */
export function isRecipeLowCalorie(recipe: Recipe): boolean {
  if (recipe.isLowCalorie !== undefined) return recipe.isLowCalorie;
  if (recipe.nutrition?.calorieTier === 'low') return true;
  const kcal = parseKcalNumber(recipe.estimatedCalories);
  return kcal > 0 && kcal <= 350;
}

/**
 * Enriches any recipe with full nutrition info and low-calorie flag
 */
export function enrichRecipeWithCalories(recipe: Recipe): Recipe {
  const nutrition = calculateRecipeNutrition(recipe);
  const isLow = nutrition.calorieTier === 'low' || isRecipeLowCalorie(recipe);
  return {
    ...recipe,
    estimatedCalories: `${nutrition.caloriesPerServing} kcal`,
    nutrition,
    isLowCalorie: isLow,
  };
}

/**
 * Formats calorie tier for UI in the selected language
 */
export function getCalorieBadgeDetails(
  tier: 'low' | 'moderate' | 'high',
  language: SupportedLanguage
): {
  label: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
  icon: string;
} {
  const isMy = language === 'my';
  switch (tier) {
    case 'low':
      return {
        label: isMy ? 'ကယ်လိုရီနည်း (Low Cal)' : 'Low Calorie',
        bgClass: 'bg-[#3F624D]/10',
        textClass: 'text-[#3F624D]',
        borderClass: 'border-[#3F624D]/30',
        icon: '🥗',
      };
    case 'moderate':
      return {
        label: isMy ? 'ကယ်လိုရီ သင့်တင့်' : 'Moderate Cal',
        bgClass: 'bg-[#C19A6B]/15',
        textClass: 'text-[#2C2621]',
        borderClass: 'border-[#C19A6B]/40',
        icon: '⚖️',
      };
    case 'high':
      return {
        label: isMy ? 'ကယ်လိုရီများ' : 'High Calorie',
        bgClass: 'bg-rose-900/8',
        textClass: 'text-rose-900',
        borderClass: 'border-rose-900/25',
        icon: '🔥',
      };
  }
}
