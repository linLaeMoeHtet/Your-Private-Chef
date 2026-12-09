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
  amountEn?: string;
  isPantryStaple?: boolean;
  note?: string;
  noteEn?: string;
}

export interface LocalizedStepContent {
  title: string;
  instruction: string;
  tip?: string;
}

export interface RecipeStep {
  stepNumber: number;
  title: string;
  titleEn?: string;
  instruction: string;
  instructionEn?: string;
  timerMinutes?: number;
  tip?: string;
  tipEn?: string;
  translations?: Partial<Record<SupportedLanguage, LocalizedStepContent>>;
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
  generatedLanguage?: SupportedLanguage;
  country?: string;
  countryName?: string;
  countryNameEn?: string;
  countryFlag?: string;
  titleMy: string;
  titleEn: string;
  titleNative?: string;
  tagline: string;
  taglineEn?: string;
  category: string;
  categoryEn?: string;
  difficulty: 'လွယ်ကူ' | 'အလယ်အလတ်' | 'ကျွမ်းကျင်' | string;
  difficultyEn?: string;
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  servings: number;
  estimatedCalories: string;
  nutrition?: NutritionInfo;
  isLowCalorie?: boolean;
  pantryMatchScore: number;
  mainIngredientsUsed: string[];
  missingOrOptionalIngredients: string[];
  missingOrOptionalIngredientsEn?: string[];
  ingredients: RecipeIngredient[];
  steps: RecipeStep[];
  chefTips?: string;
  chefTipsEn?: string;
  nutritionHighlights?: string;
  nutritionHighlightsEn?: string;
  flavorProfile?: string;
  flavorProfileEn?: string;
  foodConflictWarnings?: FoodConflictWarning[];
  isBookmarked?: boolean;
  localizedMeta?: Partial<Record<SupportedLanguage, {
    title?: string;
    tagline?: string;
    chefTips?: string;
    nutritionHighlights?: string;
    category?: string;
    difficulty?: string;
  }>>;
}

export interface GenerationResult {
  generatedLanguage?: SupportedLanguage;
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
