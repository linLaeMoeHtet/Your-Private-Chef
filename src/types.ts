export type SupportedLanguage = 'my' | 'en' | 'th' | 'zh' | 'km' | 'lo' | 'es';

export interface FoodConflictWarning {
  severity: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  ingredientsInvolved: string[];
}

export interface DetectedIngredient {
  nameMy: string;
  nameEn: string;
  category?: string;
  freshnessOrState?: string;
}

export interface RecipeIngredient {
  itemMy: string;
  itemEn: string;
  amount: string;
  isPantryStaple?: boolean;
  note?: string;
}

export interface RecipeStep {
  stepNumber: number;
  title: string;
  instruction: string;
  timerMinutes?: number;
  tip?: string;
}

export interface IngredientCalorieDetail {
  item: string;
  amount: string;
  calories: number;
}

export interface NutritionInfo {
  caloriesPerServing: number;
  totalCalories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  fiberGrams?: number;
  calorieTier: 'low' | 'moderate' | 'high';
  calorieTag: string;
  ingredientBreakdown?: IngredientCalorieDetail[];
}

export interface Recipe {
  id: string;
  country?: string;
  countryName?: string;
  countryFlag?: string;
  titleMy: string;
  titleEn: string;
  titleNative?: string;
  tagline: string;
  category: string;
  difficulty: 'လွယ်ကူ' | 'အလယ်အလတ်' | 'ကျွမ်းကျင်' | string;
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  servings: number;
  estimatedCalories: string;
  nutrition?: NutritionInfo;
  isLowCalorie?: boolean;
  pantryMatchScore: number;
  mainIngredientsUsed: string[];
  missingOrOptionalIngredients: string[];
  ingredients: RecipeIngredient[];
  steps: RecipeStep[];
  chefTips?: string;
  nutritionHighlights?: string;
  flavorProfile?: string;
  foodConflictWarnings?: FoodConflictWarning[];
  isBookmarked?: boolean;
}

export interface GenerationResult {
  detectedIngredients?: DetectedIngredient[];
  kitchenSummary?: string;
  foodConflictWarnings?: FoodConflictWarning[];
  recipes: Recipe[];
  lowCalorieRecipes?: Recipe[];
}

export interface CookingTimerState {
  totalSeconds: number;
  remainingSeconds: number;
  isRunning: boolean;
  stepNumber: number;
}
