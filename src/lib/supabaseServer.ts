import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Recipe } from '../types.ts';

declare global {
  var _supabaseAdminClient: SupabaseClient | undefined;
}

export function isSupabaseConfigured(): boolean {
  const url = process.env.SUPABASE_URL?.trim();
  const secretKey = process.env.SUPABASE_SECRET_KEY?.trim();
  return Boolean(url && secretKey);
}

export function getSupabaseAdmin(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL?.trim();
  const secretKey = process.env.SUPABASE_SECRET_KEY?.trim();
  if (!url || !secretKey) {
    return null;
  }
  if (!globalThis._supabaseAdminClient) {
    globalThis._supabaseAdminClient = createClient(url, secretKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }
  return globalThis._supabaseAdminClient;
}

function clampString(val: unknown, maxLen: number, fallback = ''): string {
  if (typeof val !== 'string') return fallback;
  return val.slice(0, maxLen);
}

function clampStringArray(val: unknown, maxItems: number, maxStrLen = 160): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .filter((item): item is string => typeof item === 'string')
    .slice(0, maxItems)
    .map((item) => item.slice(0, maxStrLen));
}

function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefinedDeep(v);
      }
    }
    return out as T;
  }
  return value;
}

export function toSafeRecipeId(recipe: { id?: unknown; titleEn?: unknown; titleMy?: unknown }): string {
  const raw = String(recipe.id || recipe.titleEn || recipe.titleMy || 'recipe').trim();
  const sanitized = raw
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  if (sanitized.length >= 1) {
    return sanitized.slice(0, 128);
  }
  let hash = 0;
  for (let i = 0; i < raw.length; i += 1) {
    hash = (hash * 31 + raw.charCodeAt(i)) | 0;
  }
  return `recipe-${Math.abs(hash)}`;
}

export interface SavedRecipeRow {
  id: string;
  owner_id: string;
  original_id: string;
  title_my: string;
  title_en: string;
  country: string | null;
  country_name: string | null;
  country_name_en: string | null;
  country_flag: string | null;
  category: string;
  category_en: string | null;
  estimated_calories: string;
  is_low_calorie: boolean;
  prep_time_minutes: number;
  cook_time_minutes: number;
  servings: number;
  recipe_data: Recipe;
  created_at?: string;
  updated_at?: string;
}

export function buildSavedRecipeRow(rawRecipe: unknown, ownerId: string): SavedRecipeRow | null {
  if (!rawRecipe || typeof rawRecipe !== 'object' || Array.isArray(rawRecipe)) {
    return null;
  }
  const input = rawRecipe as Partial<Recipe>;
  const safeId = toSafeRecipeId(input);
  const titleMy = clampString(input.titleMy || input.titleEn || '', 200).trim();
  const titleEn = clampString(input.titleEn || input.titleMy || '', 200).trim();

  if (!titleMy && !titleEn) {
    return null;
  }

  const safeIngredients =
    Array.isArray(input.ingredients) && input.ingredients.length > 0
      ? input.ingredients.slice(0, 50).map((ing) => stripUndefinedDeep(ing))
      : [{ itemMy: 'ပါဝင်ပစ္စည်း', itemEn: 'Ingredients', amount: '-' }];

  const safeSteps =
    Array.isArray(input.steps) && input.steps.length > 0
      ? input.steps.slice(0, 40).map((step, idx) =>
          stripUndefinedDeep({
            stepNumber: typeof step?.stepNumber === 'number' ? step.stepNumber : idx + 1,
            title: clampString(step?.title || `Step ${idx + 1}`, 200),
            titleEn: step?.titleEn ? clampString(step.titleEn, 200) : undefined,
            instruction: clampString(step?.instruction || '', 2000),
            instructionEn: step?.instructionEn ? clampString(step.instructionEn, 2000) : undefined,
            timerMinutes: typeof step?.timerMinutes === 'number' ? step.timerMinutes : undefined,
            tip: step?.tip ? clampString(step.tip, 500) : undefined,
            tipEn: step?.tipEn ? clampString(step.tipEn, 500) : undefined,
            translations:
              step?.translations && typeof step.translations === 'object'
                ? stripUndefinedDeep(step.translations)
                : undefined,
          })
        )
      : [{ stepNumber: 1, title: 'Step 1', instruction: 'Prepare and cook.' }];

  const originalId = clampString(input.id || safeId, 200, safeId);
  const prepTimeMinutes = Math.max(0, Math.min(1440, Number(input.prepTimeMinutes) || 0));
  const cookTimeMinutes = Math.max(0, Math.min(1440, Number(input.cookTimeMinutes) || 0));
  const servings = Math.max(1, Math.min(100, Number(input.servings) || 1));

  const normalizedRecipe: Recipe = stripUndefinedDeep({
    id: originalId,
    country: input.country ? clampString(input.country, 60) : undefined,
    countryName: input.countryName ? clampString(input.countryName, 100) : undefined,
    countryNameEn: input.countryNameEn ? clampString(input.countryNameEn, 100) : undefined,
    countryFlag: input.countryFlag ? clampString(input.countryFlag, 20) : undefined,
    titleMy: titleMy || titleEn,
    titleEn: titleEn || titleMy,
    titleNative: input.titleNative ? clampString(input.titleNative, 200) : undefined,
    tagline: clampString(input.tagline ?? '', 500, ''),
    taglineEn: input.taglineEn ? clampString(input.taglineEn, 500) : undefined,
    category: clampString(input.category ?? '', 100, ''),
    categoryEn: input.categoryEn ? clampString(input.categoryEn, 100) : undefined,
    difficulty: clampString(input.difficulty ?? 'လွယ်ကူ', 60, 'လွယ်ကူ'),
    difficultyEn: input.difficultyEn ? clampString(input.difficultyEn, 60) : undefined,
    prepTimeMinutes,
    cookTimeMinutes,
    servings,
    estimatedCalories: clampString(input.estimatedCalories ?? '', 80, ''),
    nutrition:
      input.nutrition && typeof input.nutrition === 'object'
        ? stripUndefinedDeep(input.nutrition)
        : undefined,
    isLowCalorie: Boolean(input.isLowCalorie),
    pantryMatchScore: Math.max(0, Math.min(100, Number(input.pantryMatchScore) || 0)),
    mainIngredientsUsed: clampStringArray(input.mainIngredientsUsed, 30),
    missingOrOptionalIngredients: clampStringArray(input.missingOrOptionalIngredients, 30),
    missingOrOptionalIngredientsEn: input.missingOrOptionalIngredientsEn
      ? clampStringArray(input.missingOrOptionalIngredientsEn, 30)
      : undefined,
    ingredients: safeIngredients,
    steps: safeSteps,
    chefTips: input.chefTips ? clampString(input.chefTips, 1000) : undefined,
    chefTipsEn: input.chefTipsEn ? clampString(input.chefTipsEn, 1000) : undefined,
    nutritionHighlights: input.nutritionHighlights
      ? clampString(input.nutritionHighlights, 1000)
      : undefined,
    nutritionHighlightsEn: input.nutritionHighlightsEn
      ? clampString(input.nutritionHighlightsEn, 1000)
      : undefined,
    flavorProfile: input.flavorProfile ? clampString(input.flavorProfile, 300) : undefined,
    flavorProfileEn: input.flavorProfileEn ? clampString(input.flavorProfileEn, 300) : undefined,
    foodConflictWarnings: Array.isArray(input.foodConflictWarnings)
      ? input.foodConflictWarnings.slice(0, 20).map((w) => stripUndefinedDeep(w))
      : undefined,
    generatedLanguage: input.generatedLanguage,
    localizedMeta:
      input.localizedMeta && typeof input.localizedMeta === 'object'
        ? stripUndefinedDeep(input.localizedMeta)
        : undefined,
    isBookmarked: true,
  });

  return {
    id: safeId,
    owner_id: ownerId,
    original_id: originalId,
    title_my: normalizedRecipe.titleMy,
    title_en: normalizedRecipe.titleEn,
    country: normalizedRecipe.country ?? null,
    country_name: normalizedRecipe.countryName ?? null,
    country_name_en: normalizedRecipe.countryNameEn ?? null,
    country_flag: normalizedRecipe.countryFlag ?? null,
    category: normalizedRecipe.category,
    category_en: normalizedRecipe.categoryEn ?? null,
    estimated_calories: normalizedRecipe.estimatedCalories,
    is_low_calorie: Boolean(normalizedRecipe.isLowCalorie),
    prep_time_minutes: prepTimeMinutes,
    cook_time_minutes: cookTimeMinutes,
    servings,
    recipe_data: normalizedRecipe,
    updated_at: new Date().toISOString(),
  };
}

export function hydrateRecipeFromRow(row: SavedRecipeRow): Recipe {
  const base = (row.recipe_data || {}) as Recipe;
  return {
    ...base,
    id: row.original_id || base.id || row.id,
    titleMy: row.title_my || base.titleMy,
    titleEn: row.title_en || base.titleEn,
    isBookmarked: true,
  };
}

export function isSupabaseMissingTableError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const code = 'code' in error ? String((error as { code?: unknown }).code) : '';
  const message = 'message' in error ? String((error as { message?: unknown }).message) : '';
  return (
    code === '42P01' ||
    code === 'PGRST205' ||
    message.includes('Could not find the table') ||
    message.includes('does not exist')
  );
}
