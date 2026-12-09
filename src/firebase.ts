import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, User } from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  setDoc,
  serverTimestamp,
  DocumentData,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { Recipe } from './types';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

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

export function toSafeRecipeDocId(recipe: Pick<Recipe, 'id' | 'titleEn' | 'titleMy'>): string {
  const raw = (recipe.id || recipe.titleEn || recipe.titleMy || 'recipe').trim();
  const sanitized = raw.replace(/[^a-zA-Z0-9_-]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
  if (sanitized.length >= 1) {
    return sanitized.slice(0, 128);
  }
  let hash = 0;
  for (let i = 0; i < raw.length; i += 1) {
    hash = (hash * 31 + raw.charCodeAt(i)) | 0;
  }
  return `recipe-${Math.abs(hash)}`;
}

export async function ensureUserProfile(user: User): Promise<void> {
  const path = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  const displayName = clampString(user.displayName ?? '', 100, '');
  const photoURL = clampString(user.photoURL ?? '', 500, '');

  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        displayName,
        photoURL,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const existing = snap.data();
      if (existing.displayName !== displayName || existing.photoURL !== photoURL) {
        await setDoc(
          userRef,
          {
            uid: user.uid,
            displayName,
            photoURL,
            createdAt: existing.createdAt ?? serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function toSavedRecipePayload(
  recipe: Recipe,
  docId: string,
  uid: string
): Record<string, unknown> {
  const safeIngredients =
    Array.isArray(recipe.ingredients) && recipe.ingredients.length > 0
      ? recipe.ingredients.slice(0, 50).map((ing) => stripUndefinedDeep(ing))
      : [{ itemMy: 'ပါဝင်ပစ္စည်း', itemEn: 'Ingredients', amount: '-' }];

  const safeSteps =
    Array.isArray(recipe.steps) && recipe.steps.length > 0
      ? recipe.steps.slice(0, 40).map((step, idx) =>
          stripUndefinedDeep({
            stepNumber: typeof step.stepNumber === 'number' ? step.stepNumber : idx + 1,
            title: step.title || `Step ${idx + 1}`,
            titleEn: step.titleEn,
            instruction: step.instruction || '',
            instructionEn: step.instructionEn,
            timerMinutes: step.timerMinutes,
            tip: step.tip,
            tipEn: step.tipEn,
          })
        )
      : [{ stepNumber: 1, title: 'Step 1', instruction: 'Prepare and cook.' }];

  const payload: Record<string, unknown> = {
    id: docId,
    ownerId: uid,
    originalId: clampString(recipe.id || docId, 200, docId),
    titleMy: clampString(recipe.titleMy || recipe.titleEn || 'Untitled Recipe', 200, 'Untitled Recipe'),
    titleEn: clampString(recipe.titleEn || recipe.titleMy || 'Untitled Recipe', 200, 'Untitled Recipe'),
    tagline: clampString(recipe.tagline ?? '', 500, ''),
    category: clampString(recipe.category ?? '', 100, ''),
    difficulty: clampString(recipe.difficulty ?? 'လွယ်ကူ', 60, 'လွယ်ကူ'),
    prepTimeMinutes: Math.max(0, Math.min(1440, Number(recipe.prepTimeMinutes) || 0)),
    cookTimeMinutes: Math.max(0, Math.min(1440, Number(recipe.cookTimeMinutes) || 0)),
    servings: Math.max(1, Math.min(100, Number(recipe.servings) || 1)),
    estimatedCalories: clampString(recipe.estimatedCalories ?? '', 80, ''),
    pantryMatchScore: Math.max(0, Math.min(100, Number(recipe.pantryMatchScore) || 0)),
    ingredients: safeIngredients,
    steps: safeSteps,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (recipe.country) payload.country = clampString(recipe.country, 60);
  if (recipe.countryName) payload.countryName = clampString(recipe.countryName, 100);
  if (recipe.countryNameEn) payload.countryNameEn = clampString(recipe.countryNameEn, 100);
  if (recipe.countryFlag) payload.countryFlag = clampString(recipe.countryFlag, 20);
  if (recipe.titleNative) payload.titleNative = clampString(recipe.titleNative, 200);
  if (recipe.taglineEn) payload.taglineEn = clampString(recipe.taglineEn, 500);
  if (recipe.categoryEn) payload.categoryEn = clampString(recipe.categoryEn, 100);
  if (recipe.difficultyEn) payload.difficultyEn = clampString(recipe.difficultyEn, 60);
  if (recipe.nutrition && typeof recipe.nutrition === 'object') {
    payload.nutrition = stripUndefinedDeep(recipe.nutrition);
  }
  if (typeof recipe.isLowCalorie === 'boolean') payload.isLowCalorie = recipe.isLowCalorie;
  if (Array.isArray(recipe.mainIngredientsUsed)) {
    payload.mainIngredientsUsed = clampStringArray(recipe.mainIngredientsUsed, 30);
  }
  if (Array.isArray(recipe.missingOrOptionalIngredients)) {
    payload.missingOrOptionalIngredients = clampStringArray(recipe.missingOrOptionalIngredients, 30);
  }
  if (Array.isArray(recipe.missingOrOptionalIngredientsEn)) {
    payload.missingOrOptionalIngredientsEn = clampStringArray(recipe.missingOrOptionalIngredientsEn, 30);
  }
  if (recipe.chefTips) payload.chefTips = clampString(recipe.chefTips, 1000);
  if (recipe.chefTipsEn) payload.chefTipsEn = clampString(recipe.chefTipsEn, 1000);
  if (recipe.nutritionHighlights) payload.nutritionHighlights = clampString(recipe.nutritionHighlights, 1000);
  if (recipe.nutritionHighlightsEn) {
    payload.nutritionHighlightsEn = clampString(recipe.nutritionHighlightsEn, 1000);
  }
  if (recipe.flavorProfile) payload.flavorProfile = clampString(recipe.flavorProfile, 300);
  if (recipe.flavorProfileEn) payload.flavorProfileEn = clampString(recipe.flavorProfileEn, 300);
  if (Array.isArray(recipe.foodConflictWarnings)) {
    payload.foodConflictWarnings = recipe.foodConflictWarnings
      .slice(0, 20)
      .map((w) => stripUndefinedDeep(w));
  }

  return payload;
}

export function fromSavedRecipeDoc(data: DocumentData): Recipe {
  return {
    id: (data.originalId as string) || (data.id as string),
    country: data.country,
    countryName: data.countryName,
    countryNameEn: data.countryNameEn,
    countryFlag: data.countryFlag,
    titleMy: data.titleMy,
    titleEn: data.titleEn,
    titleNative: data.titleNative,
    tagline: data.tagline,
    taglineEn: data.taglineEn,
    category: data.category,
    categoryEn: data.categoryEn,
    difficulty: data.difficulty,
    difficultyEn: data.difficultyEn,
    prepTimeMinutes: data.prepTimeMinutes,
    cookTimeMinutes: data.cookTimeMinutes,
    servings: data.servings,
    estimatedCalories: data.estimatedCalories,
    nutrition: data.nutrition,
    isLowCalorie: data.isLowCalorie,
    pantryMatchScore: data.pantryMatchScore,
    mainIngredientsUsed: data.mainIngredientsUsed || [],
    missingOrOptionalIngredients: data.missingOrOptionalIngredients || [],
    missingOrOptionalIngredientsEn: data.missingOrOptionalIngredientsEn,
    ingredients: data.ingredients || [],
    steps: data.steps || [],
    chefTips: data.chefTips,
    chefTipsEn: data.chefTipsEn,
    nutritionHighlights: data.nutritionHighlights,
    nutritionHighlightsEn: data.nutritionHighlightsEn,
    flavorProfile: data.flavorProfile,
    flavorProfileEn: data.flavorProfileEn,
    foodConflictWarnings: data.foodConflictWarnings,
    isBookmarked: true,
  };
}
