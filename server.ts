import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { generateLocalFallbackRecipes } from './src/utils/recipeFallback';
import { checkFoodConflicts } from './src/utils/foodConflicts';
import { enrichRecipeWithCalories, isRecipeLowCalorie } from './src/utils/calorieCalculator';
import { safeParseJson } from './src/utils/safeJson';
import { requireServerAuth, type AuthenticatedRequest } from './src/lib/serverAuth.ts';
import {
  buildSavedRecipeRow,
  getSupabaseAdmin,
  hydrateRecipeFromRow,
  isSupabaseConfigured,
  isSupabaseMissingTableError,
  type SavedRecipeRow,
} from './src/lib/supabaseServer.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// Allow payloads with base64 photos
app.use(express.json({ limit: '25mb' }));

// 1. Initialize Google GenAI
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Helper to sanitize base64 strings
function sanitizeBase64(dataUrl: string): { data: string; mimeType: string } {
  const match = dataUrl.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,(.+)$/);
  if (match) {
    return {
      mimeType: match[1],
      data: match[2],
    };
  }
  return {
    mimeType: 'image/jpeg',
    data: dataUrl,
  };
}

// 2. Google Gemini Caller (Official @google/genai SDK)
async function callGemini(params: {
  systemPrompt?: string;
  userPrompt: string;
  imageBase64?: string;
  mimeType?: string;
  model?: string;
}): Promise<string> {
  // Ordered sequence of capable official Gemini models as defined in gemini-api skill:
  // Starts with high-availability gemini-3.1-flash-lite, followed by gemini-flash-latest and gemini-3.8-flash
  const defaultGeminiOrder = [
    'gemini-3.1-flash-lite',
    'gemini-flash-latest',
    'gemini-3.8-flash',
  ];

  let candidateModels: string[];
  if (params.model && params.model.startsWith('gemini')) {
    candidateModels = [...new Set([params.model, ...defaultGeminiOrder])];
  } else {
    candidateModels = defaultGeminiOrder;
  }

  const parts: any[] = [];

  if (params.imageBase64) {
    const { data: cleanBase64, mimeType } = sanitizeBase64(params.imageBase64);
    parts.push({
      inlineData: {
        mimeType: mimeType || 'image/jpeg',
        data: cleanBase64,
      },
    });
  }
  parts.push({ text: params.userPrompt });

  let lastError: any = null;
  for (const model of candidateModels) {
    try {
      console.log(`[Google Gemini] Requesting generation via ${model}...`);
      const generatePromise = ai.models.generateContent({
        model,
        contents: { parts },
        config: {
          systemInstruction: params.systemPrompt,
          responseMimeType: 'application/json',
          abortSignal: AbortSignal.timeout(25000),
        },
      });
      const response = await generatePromise;
      if (response.text) {
        console.log(`[Google Gemini] Successfully generated recipe with ${model}`);
        return response.text;
      }
    } catch (err: any) {
      lastError = err;
      const is503 = err?.status === 503 || String(err).includes('503') || String(err).includes('high demand');
      const is429 = err?.status === 429 || String(err).includes('429') || String(err).includes('quota') || String(err).includes('RESOURCE_EXHAUSTED');
      
      if (is503) {
        console.log(`[Google Gemini] Model ${model} is experiencing temporary high demand. Cascading to next candidate...`);
        // Brief 300ms pause to let transient traffic settle before next candidate
        await new Promise((resolve) => setTimeout(resolve, 300));
      } else if (is429) {
        console.log(`[Google Gemini] Model ${model} free-tier limit reached. Cascading to next candidate...`);
      } else {
        console.log(`[Google Gemini] Model ${model} deferred. Cascading to next candidate...`);
      }
    }
  }
  throw lastError || new Error('All Gemini candidate models were unavailable');
}

// Unified AI Dispatcher: Exclusively uses Google Gemini
async function dispatchAICall(params: {
  systemPrompt?: string;
  userPrompt: string;
  imageBase64?: string;
  mimeType?: string;
  preferredProvider?: string;
  model?: string;
}): Promise<string> {
  const targetModel = params.model && params.model.startsWith('gemini')
    ? params.model
    : 'gemini-3.1-flash-lite';

  return await callGemini({
    systemPrompt: params.systemPrompt,
    userPrompt: params.userPrompt,
    imageBase64: params.imageBase64,
    mimeType: params.mimeType,
    model: targetModel,
  });
}

// Endpoint: AI Engine Info & status
app.get(['/api/engine-status', '/engine-status'], (req, res) => {
  const hasGemini = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim());

  res.json({
    activeProvider: 'gemini',
    hasGemini,
    defaultModel: 'gemini-3.1-flash-lite',
    availableModels: [
      { id: 'gemini-3.1-flash-lite', label: 'Google Gemini 3.1 Flash Lite (High Speed & Reliable 🚀)', provider: 'Google Cloud' },
      { id: 'gemini-flash-latest', label: 'Google Gemini Flash (Balanced ⚡)', provider: 'Google Cloud' },
      { id: 'gemini-3.8-flash', label: 'Google Gemini 3.8 Flash (Deep Recipe Polish 🍲)', provider: 'Google Cloud' },
    ],
  });
});

// 1. Analyze kitchen photo to detect ingredients
app.post(['/api/recipe/analyze-photo', '/recipe/analyze-photo'], async (req, res) => {
  try {
    const { imageBase64, mimeType = 'image/jpeg', model } = req.body;

    if (!imageBase64) {
      return res.status(400).json({ error: 'Image is required' });
    }

    const systemPrompt = `You are a culinary computer vision expert and master chef of Myanmar and Asian gastronomy.
Analyze photos of kitchen pantries, countertops, refrigerators, and market baskets.
Accurately identify all raw food materials, meats, seafood, eggs, produce, herbs, and condiments.`;

    const userPrompt = `
Examine this kitchen photo with high culinary precision.
Identify all visible food ingredients, vegetables, meats, seafood, eggs, herbs, condiments, or pantry items.
Provide the Burmese name (မြန်မာအမည်) and English name.
Return ONLY valid JSON matching this schema:
{
  "detectedIngredients": [
    {
      "nameMy": "မြန်မာအမည် (ဥပမာ- ကြက်ဥ၊ ခရမ်းချဉ်သီး၊ ကန်စွန်းရွက်)",
      "nameEn": "English name (e.g. Eggs, Tomatoes, Water spinach)",
      "category": "အသားငါး / အသီးအရွက် / ဟင်းခတ်အမွှေးအကြိုင် / ကောက်ပဲသီးနှံ / အခြား",
      "freshnessOrState": "လတ်ဆတ် / ချက်ရန်အဆင်သင့် / စသည်"
    }
  ],
  "pantrySummary": "မီးဖိုချောင်ထဲရှိ ပစ္စည်းများကို သုံးသပ်ချက် (Burmese summary of what ingredients are available in the kitchen)"
}
Return valid JSON only.
`;

    const text = await dispatchAICall({
      systemPrompt,
      userPrompt,
      imageBase64,
      mimeType,
      model,
    });

    const result = safeParseJson(text) || { detectedIngredients: [] };

    return res.json(result);
  } catch (err: any) {
    console.error('Error analyzing photo:', err);
    return res.status(500).json({
      error: 'ဓာတ်ပုံမှ ဟင်းချက်ပစ္စည်းများကို ဖတ်ရှုရာတွင် အဆင်မပြေဖြစ်သွားပါသည်။ ပြန်လည်ကြိုးစားပေးပါ။',
      details: err?.message || String(err),
    });
  }
});

// 2. Generate detailed step-by-step recipes with Master Chef Prompt
app.post(['/api/recipe/generate', '/recipe/generate'], async (req, res) => {
  console.log('[API] /api/recipe/generate called. Request body received, ingredients count:', req.body?.ingredients?.length);
  try {
    const {
      ingredients = [],
      pantryStaples = [],
      imageBase64,
      mimeType = 'image/jpeg',
      cuisineType = 'အားလုံး',
      countryOrigin = 'all',
      cookingTimeMax = 'မည်သည့်အချိန်မဆို',
      servings = 2,
      dietary = '',
      language = 'my',
      cookingPersona = '',
      model,
    } = req.body;

    const ingredientsListStr = Array.isArray(ingredients) ? ingredients.join(', ') : String(ingredients);
    const pantryStaplesStr = Array.isArray(pantryStaples) ? pantryStaples.join(', ') : String(pantryStaples);

    const countryLabels: Record<string, string> = {
      all: 'International & Multi-Country Cuisines (Myanmar, Thailand, China, Cambodia, Laos, Spain, etc.)',
      my: 'Authentic Myanmar / Burmese Home Cooking (မြန်မာဟင်း)',
      th: 'Authentic Thai Cuisine (อาหารไทย - e.g. Tom Yum, Pad Kra Pao, Curries)',
      zh: 'Authentic Chinese Gastronomy (中华料理 - e.g. Sichuan Mapo, Stir-fries, Cantonese)',
      km: 'Authentic Cambodian / Khmer Cuisine (ម្ហូបខ្មែរ - e.g. Fish Amok, Lok Lak, Kroeung curries)',
      lo: 'Authentic Lao Cuisine (ອາຫານລາວ - e.g. Larb, Tam Mak Hoong, Steamed herbs)',
      es: 'Authentic Spanish Cuisine (Cocina Española - e.g. Paella, Tortilla Española, Tapas)',
      fusion: 'Creative International & Asian Fusion Cuisine',
    };

    const targetCountryDesc = countryLabels[countryOrigin] || countryLabels.all;

    const systemPrompt = `You are a world-class International Culinary Master Chef and food safety scholar.
You have encyclopedic knowledge of traditional home cooking across Southeast Asia and the world:
- Myanmar (အိမ်ချက်မြန်မာဟင်း၊ ဆီပြန်ဟင်း၊ ဟင်းခါး၊ အသုပ်၊ ရှမ်း၊ ရခိုင်၊ မွန်)
- Thailand (อาหารไทย: Tom Yum, Holy basil stir-fries, fragrant curries)
- China (中华料理: Sichuan, Cantonese, wok hei stir-fries, Mapo tofu, dumplings)
- Cambodia (ម្ហូបខ្មែរ: Fish Amok, Lok Lak, Kroeung aromatic pastes)
- Laos (ອາຫານລາວ: Larb, Khao Khoua toasted rice herb salads, Mok)
- Spain (Cocina Española: Paella, Tortilla de patatas, Gambas al Ajillo)
- Global Gastronomy & Dietary science.

CRITICAL RESPONSIBILITIES:
1. CULINARY AUTHENTICITY: Follow the requested country cuisine preference: ${targetCountryDesc}.
2. FOOD SAFETY & TRADITIONAL INCOMPATIBILITY WARNINGS (ဓာတ်ဆန့်ကျင်/မတည့်သော အစားအစာများ):
   Carefully scrutinize the ingredients for toxic, allergenic, or contraindicated pairs in traditional medicine and dietary science:
   - Mushrooms + Bamboo shoots (မှို + မျှစ်: severe digestive toxicity/nausea)
   - Eggs + Honey (ကြက်ဥ + ပျားရည်: indigestion/bloating)
   - Milk + Sour/Citrus/Roselle (နို့ + သံပရာ/ချဉ်ပေါင်: curdling, severe stomach spasms)
   - Watermelon + Milk (ဖရဲသီး + နို့: diarrhea, stomach disorder)
   - Durian + Alcohol (ဒူးရင်းသီး + အရက်/ဘီယာ: ALDH inhibition, dangerous blood pressure spike)
   - Sprouted/green potatoes (solanine poisoning)
   - Shellfish/Peanuts/Gluten allergens.
   If ANY contraindicated pairing or health hazard is found, provide explicit warnings in "foodConflictWarnings".
3. LANGUAGE: All recipe titles, steps, and tips must be written fluently in the requested language: "${language}" (my: Burmese, en: English, th: Thai, zh: Chinese, km: Khmer, lo: Lao, es: Spanish). If Burmese (my) is chosen, use natural, appetizing Burmese prose.`;

    const personaInstruction =
      cookingPersona === 'student'
        ? 'Student Mode (ကျောင်းသား): Keep recipes fast (under 20 mins), budget-friendly, single-pan or minimal steps, with simple ingredients.'
        : cookingPersona === 'homemaker'
        ? 'Homemaker Mode (အိမ်ရှင်မ): Craft comforting, rich, well-rounded family-style dishes with authentic depth of flavor.'
        : 'Standard Home Cooking';

    const userPrompt = `
KITCHEN SITUATION:
- Ingredients available: ${ingredientsListStr || 'None specified in text (inspect attached photo)'}
- Household Pantry Staples Available: ${pantryStaplesStr || 'Oil, Salt, Seasoning, Garlic, Onions, Soy sauce, Turmeric'}
- Target Country / Cuisine: ${targetCountryDesc} (${countryOrigin})
- Category / Dish Type: ${cuisineType}
- Cook Profile: ${personaInstruction}
- Maximum Cooking Time: ${cookingTimeMax}
- Number of Diners: ${servings} persons
- Dietary / Allergies: ${dietary || 'None'}
- Response Language: ${language}

MISSION:
1. Formulate 2 to 3 delicious, authentic recipes fitting the requested cuisine style (${targetCountryDesc}), dish type (${cuisineType}), and cook profile (${personaInstruction}).
2. Provide step-by-step instructions with timer minutes and chef tips.
3. CALORIE & NUTRITION CALCULATION: Calculate precise calories per serving (e.g. "280 kcal"), nutritional values (protein, carbs, fat, fiber). If possible, include at least one healthy low-calorie recipe (< 350 kcal per serving).
4. If any ingredients clash or are contraindicated, report them in "foodConflictWarnings".
5. Assign appropriate country code ('my', 'th', 'zh', 'km', 'lo', 'es', etc.) and flag emoji to each recipe.

OUTPUT FORMAT:
Return strictly valid JSON with this exact structure (no markdown, no extra text):
{
  "detectedIngredients": [
    {
      "nameMy": "Local ingredient name",
      "nameEn": "English ingredient name"
    }
  ],
  "kitchenSummary": "Chef evaluation and advice in the target language",
  "foodConflictWarnings": [
    {
      "severity": "high" or "medium" or "low",
      "title": "Warning title in target language",
      "description": "Explanation of the clash and safe advice in target language",
      "ingredientsInvolved": ["ingredient 1", "ingredient 2"]
    }
  ],
  "recipes": [
    {
      "id": "recipe-1",
      "country": "th",
      "countryName": "Thailand",
      "countryFlag": "🇹🇭",
      "titleMy": "Recipe name in Burmese",
      "titleEn": "Recipe title in English",
      "titleNative": "Recipe title in target language (${language}) or original cuisine name",
      "tagline": "Appetizing description in target language (${language})",
      "taglineEn": "Appetizing description in English",
      "category": "Dish style in target language (${language})",
      "categoryEn": "Curry / Soup / Stir-fry / Salad",
      "difficulty": "Difficulty in target language (${language})",
      "difficultyEn": "Easy / Medium / Hard",
      "prepTimeMinutes": 10,
      "cookTimeMinutes": 20,
      "servings": ${servings},
      "estimatedCalories": "350 kcal",
      "pantryMatchScore": 95,
      "mainIngredientsUsed": ["ingredient1", "ingredient2"],
      "missingOrOptionalIngredients": ["optional herb"],
      "ingredients": [
        {
          "itemMy": "Item in Burmese/target language",
          "itemEn": "Item in English",
          "amount": "Quantity in target language",
          "amountEn": "Quantity in English",
          "isPantryStaple": false,
          "note": "Prep note"
        }
      ],
      "steps": [
        {
          "stepNumber": 1,
          "title": "Step title fluently written in target language (${language})",
          "titleEn": "Step title in English",
          "instruction": "Detailed step-by-step instruction fluently written in target language (${language})",
          "instructionEn": "Detailed step-by-step instruction in English",
          "timerMinutes": 5,
          "tip": "Helpful cooking tip in target language (${language})",
          "tipEn": "Helpful cooking tip in English"
        }
      ],
      "chefTips": "Master Chef secret technique in target language (${language})",
      "chefTipsEn": "Master Chef secret technique in English",
      "nutritionHighlights": "Nutritional benefits in target language (${language})",
      "nutritionHighlightsEn": "Nutritional benefits in English",
      "flavorProfile": "Taste description in target language (${language})"
    }
  ]
}
`;

    let text = '';
    try {
      text = await dispatchAICall({
        systemPrompt,
        userPrompt,
        imageBase64,
        mimeType,
        model,
      });
    } catch (aiErr: any) {
      console.log('[API] External AI generation deferred to local culinary engine:', aiErr?.message || aiErr);
    }

    let result: any = null;
    if (text) {
      result = safeParseJson(text);
    }

    // If AI failed or returned empty/invalid recipes, use rich recipe templates
    if (!result || !result.recipes || !Array.isArray(result.recipes) || result.recipes.length === 0) {
      console.log('[API] Formulating fallback recipes based on ingredients...');
      result = generateLocalFallbackRecipes({
        ingredients: Array.isArray(ingredients) && ingredients.length > 0 ? ingredients : ['ကြက်သား', 'အာလူး'],
        pantryStaples: Array.isArray(pantryStaples) ? pantryStaples : [],
        cuisineType,
        countryOrigin,
        servings,
        language: language as any,
        cookingPersona: cookingPersona === 'student' || cookingPersona === 'homemaker' ? cookingPersona : undefined,
      });
    } else {
      result.generatedLanguage = language;
      result.recipes = result.recipes.map((r: any) => ({
        ...r,
        generatedLanguage: language,
        steps: Array.isArray(r.steps)
          ? r.steps.map((st: any) => ({
              ...st,
              translations: {
                ...(st.translations || {}),
                [language]: {
                  title: st.title,
                  instruction: st.instruction,
                  tip: st.tip,
                },
                ...(st.titleEn || st.instructionEn
                  ? {
                      en: {
                        title: st.titleEn || st.title,
                        instruction: st.instructionEn || st.instruction,
                        tip: st.tipEn || st.tip,
                      },
                    }
                  : {}),
              },
            }))
          : [],
      }));
    }

    // Double check food clash warnings on the final result
    const localConflicts = checkFoodConflicts(ingredients, language as any);
    if (localConflicts.length > 0) {
      const existing = result.foodConflictWarnings || [];
      const merged = [...existing];
      for (const lc of localConflicts) {
        if (!merged.some((m: any) => m.title === lc.title)) {
          merged.push(lc);
        }
      }
      result.foodConflictWarnings = merged;
      // Also propagate to individual recipes if not present
      if (Array.isArray(result.recipes)) {
        result.recipes.forEach((r: any) => {
          if (!r.foodConflictWarnings || r.foodConflictWarnings.length === 0) {
            r.foodConflictWarnings = merged;
          }
        });
      }
    }

    // Always calculate and enrich recipes with accurate nutritional metrics
    if (Array.isArray(result.recipes)) {
      result.recipes = result.recipes.map((r: any) => enrichRecipeWithCalories(r));
      result.lowCalorieRecipes = result.recipes.filter((r: any) => isRecipeLowCalorie(r));
    }

    return res.json(result);
  } catch (err: any) {
    console.error('Error generating recipes:', err);
    try {
      const {
        ingredients = ['ကြက်သား', 'အာလူး'],
        pantryStaples = [],
        cuisineType = 'အားလုံး',
        countryOrigin = 'all',
        servings = 2,
        language = 'my',
        cookingPersona = '',
      } = req.body || {};
      const fallbackResult = generateLocalFallbackRecipes({
        ingredients: Array.isArray(ingredients) && ingredients.length > 0 ? ingredients : ['ကြက်သား', 'အာလူး'],
        pantryStaples: Array.isArray(pantryStaples) ? pantryStaples : [],
        cuisineType,
        countryOrigin,
        servings,
        language: language as any,
        cookingPersona: cookingPersona === 'student' || cookingPersona === 'homemaker' ? cookingPersona : undefined,
      });
      return res.json(fallbackResult);
    } catch {
      return res.status(500).json({
        error: 'ဟင်းချက်နည်း ဖန်တီးရာတွင် အခက်အခဲရှိသွားပါသည်။ ပြန်လည်စမ်းသပ်ပေးပါ။',
        details: err?.message || String(err),
      });
    }
  }
});

// 3. Translate/adapt existing recipes & step-by-step instructions when user switches language
app.post(['/api/recipe/localize', '/recipe/localize'], async (req, res) => {
  try {
    const { recipes = [], kitchenSummary = '', targetLanguage = 'en' } = req.body || {};
    if (!Array.isArray(recipes) || recipes.length === 0) {
      return res.json({ recipes: [], kitchenSummary });
    }

    const langNames: Record<string, string> = {
      my: 'Natural conversational Burmese (မြန်မာဘာသာ)',
      en: 'Natural English',
      th: 'Natural Thai (ภาษาไทย)',
      zh: 'Natural Simplified Chinese (简体中文)',
      km: 'Natural Khmer (ភាសាខ្មែរ)',
      lo: 'Natural Lao (ພາສາລາວ)',
      es: 'Natural Spanish (Español)',
    };
    const langLabel = langNames[targetLanguage] || 'Natural English';

    const compactPayload = recipes.map((r: any) => ({
      id: r.id,
      title: r.titleEn || r.titleMy,
      tagline: r.taglineEn || r.tagline,
      category: r.categoryEn || r.category,
      difficulty: r.difficultyEn || r.difficulty,
      chefTips: r.chefTipsEn || r.chefTips || '',
      nutritionHighlights: r.nutritionHighlightsEn || r.nutritionHighlights || '',
      steps: (r.steps || []).map((s: any) => ({
        stepNumber: s.stepNumber,
        title: s.titleEn || s.title,
        instruction: s.instructionEn || s.instruction,
        tip: s.tipEn || s.tip || '',
      })),
    }));

    const userPrompt = `Translate the following culinary summary and recipe steps fluently into ${langLabel}.
Keep culinary measurements, clarity, and natural cooking tone accurate.
Input JSON:
${JSON.stringify({ kitchenSummary, recipes: compactPayload })}

Return ONLY valid JSON matching:
{
  "kitchenSummary": "translated summary",
  "recipes": [
    {
      "id": "same recipe id",
      "title": "translated dish title",
      "tagline": "translated tagline",
      "category": "translated category",
      "difficulty": "translated difficulty",
      "chefTips": "translated chef tips",
      "nutritionHighlights": "translated nutrition note",
      "steps": [
        {
          "stepNumber": 1,
          "title": "translated step title",
          "instruction": "translated step instruction",
          "tip": "translated step tip or empty string"
        }
      ]
    }
  ]
}`;

    const text = await dispatchAICall({
      systemPrompt: `You are a bilingual culinary translator fluent in Burmese, English, Thai, Chinese, Khmer, Lao, and Spanish. Return valid JSON only.`,
      userPrompt,
      model: 'gemini-3.1-flash-lite',
    });

    const parsed = safeParseJson(text);
    if (!parsed || !Array.isArray(parsed.recipes)) {
      return res.status(200).json({ recipes, kitchenSummary, localized: false });
    }

    const byId = new Map<string, any>();
    for (const item of parsed.recipes) {
      if (item?.id) byId.set(item.id, item);
    }

    const updatedRecipes = recipes.map((orig: any) => {
      const tr = byId.get(orig.id);
      if (!tr) return orig;
      const stepMap = new Map<number, any>();
      for (const st of tr.steps || []) {
        if (typeof st?.stepNumber === 'number') stepMap.set(st.stepNumber, st);
      }

      return {
        ...orig,
        localizedMeta: {
          ...(orig.localizedMeta || {}),
          [targetLanguage]: {
            title: tr.title,
            tagline: tr.tagline,
            category: tr.category,
            difficulty: tr.difficulty,
            chefTips: tr.chefTips,
            nutritionHighlights: tr.nutritionHighlights,
          },
        },
        steps: (orig.steps || []).map((st: any) => {
          const translatedStep = stepMap.get(st.stepNumber);
          if (!translatedStep) return st;
          return {
            ...st,
            translations: {
              ...(st.translations || {}),
              [targetLanguage]: {
                title: translatedStep.title || st.titleEn || st.title,
                instruction: translatedStep.instruction || st.instructionEn || st.instruction,
                tip: translatedStep.tip || undefined,
              },
            },
          };
        }),
      };
    });

    return res.json({
      kitchenSummary: parsed.kitchenSummary || kitchenSummary,
      recipes: updatedRecipes,
      localized: true,
    });
  } catch (err: any) {
    console.warn('[API] /api/recipe/localize fallback:', err?.message || err);
    return res.status(200).json({
      recipes: req.body?.recipes || [],
      kitchenSummary: req.body?.kitchenSummary || '',
      localized: false,
    });
  }
});

// Helper to upsert authenticated user profile in Supabase
async function upsertSupabaseUserProfile(
  authUser: NonNullable<AuthenticatedRequest['authUser']>
) {
  const supabase = getSupabaseAdmin();
  if (!supabase) return { error: new Error('Supabase not configured') };

  const { error } = await supabase.from('user_profiles').upsert(
    {
      uid: authUser.uid,
      display_name: authUser.displayName.slice(0, 100),
      photo_url: authUser.photoURL.slice(0, 500),
      email: authUser.email.slice(0, 200),
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'uid' }
  );

  return { error };
}

// Supabase Saved Recipes API (authenticated via Firebase ID token or Supabase JWKS JWT)
app.get('/api/saved-recipes', requireServerAuth, async (req: AuthenticatedRequest, res) => {
  if (!isSupabaseConfigured()) {
    return res.status(503).json({
      configured: false,
      code: 'SUPABASE_NOT_CONFIGURED',
      error: 'Supabase environment variables are not configured on the server.',
    });
  }

  const supabase = getSupabaseAdmin();
  const authUser = req.authUser!;
  if (!supabase) {
    return res.status(503).json({
      configured: false,
      code: 'SUPABASE_NOT_CONFIGURED',
      error: 'Supabase client unavailable.',
    });
  }

  try {
    const { error: profileError } = await upsertSupabaseUserProfile(authUser);
    if (profileError) {
      if (isSupabaseMissingTableError(profileError)) {
        return res.status(503).json({
          configured: false,
          code: 'SUPABASE_TABLES_MISSING',
          error: 'Supabase tables are not initialized yet. Run supabase/schema.sql in Supabase SQL Editor.',
        });
      }
      console.error('[Supabase] Profile upsert error:', profileError);
      return res.status(500).json({ error: 'Database query failed. Please try again later.' });
    }

    const { data, error } = await supabase
      .from('saved_recipes')
      .select('*')
      .eq('owner_id', authUser.uid)
      .order('created_at', { ascending: false })
      .limit(100);

    if (error) {
      if (isSupabaseMissingTableError(error)) {
        return res.status(503).json({
          configured: false,
          code: 'SUPABASE_TABLES_MISSING',
          error: 'Supabase tables are not initialized yet. Run supabase/schema.sql in Supabase SQL Editor.',
        });
      }
      console.error('[Supabase] Saved recipes list error:', error);
      return res.status(500).json({ error: 'Failed to load saved recipes.' });
    }

    const recipes = ((data || []) as SavedRecipeRow[]).map(hydrateRecipeFromRow);
    return res.json({ configured: true, recipes });
  } catch (err) {
    console.error('[Supabase] Unexpected GET /api/saved-recipes error:', err);
    return res.status(500).json({ error: 'Failed to load saved recipes.' });
  }
});

app.post('/api/saved-recipes', requireServerAuth, async (req: AuthenticatedRequest, res) => {
  if (!isSupabaseConfigured()) {
    return res.status(503).json({
      configured: false,
      code: 'SUPABASE_NOT_CONFIGURED',
      error: 'Supabase environment variables are not configured on the server.',
    });
  }

  const supabase = getSupabaseAdmin();
  const authUser = req.authUser!;
  if (!supabase) {
    return res.status(503).json({ configured: false, error: 'Supabase client unavailable.' });
  }

  const row = buildSavedRecipeRow(req.body?.recipe, authUser.uid);
  if (!row) {
    return res.status(400).json({ error: 'Valid recipe object with a title is required.' });
  }

  try {
    const { error: profileError } = await upsertSupabaseUserProfile(authUser);
    if (profileError) {
      if (isSupabaseMissingTableError(profileError)) {
        return res.status(503).json({
          configured: false,
          code: 'SUPABASE_TABLES_MISSING',
          error: 'Supabase tables are not initialized yet.',
        });
      }
      console.error('[Supabase] Profile upsert error:', profileError);
      return res.status(500).json({ error: 'Failed to save recipe.' });
    }

    const { data, error } = await supabase
      .from('saved_recipes')
      .upsert(row, { onConflict: 'owner_id,id' })
      .select('*')
      .single();

    if (error) {
      if (isSupabaseMissingTableError(error)) {
        return res.status(503).json({
          configured: false,
          code: 'SUPABASE_TABLES_MISSING',
          error: 'Supabase tables are not initialized yet.',
        });
      }
      console.error('[Supabase] Save recipe error:', error);
      return res.status(500).json({ error: 'Failed to save recipe.' });
    }

    return res.json({
      configured: true,
      recipe: hydrateRecipeFromRow(data as SavedRecipeRow),
    });
  } catch (err) {
    console.error('[Supabase] Unexpected POST /api/saved-recipes error:', err);
    return res.status(500).json({ error: 'Failed to save recipe.' });
  }
});

app.post('/api/saved-recipes/sync', requireServerAuth, async (req: AuthenticatedRequest, res) => {
  if (!isSupabaseConfigured()) {
    return res.status(503).json({
      configured: false,
      code: 'SUPABASE_NOT_CONFIGURED',
      error: 'Supabase environment variables are not configured on the server.',
    });
  }

  const supabase = getSupabaseAdmin();
  const authUser = req.authUser!;
  if (!supabase) {
    return res.status(503).json({ configured: false, error: 'Supabase client unavailable.' });
  }

  const rawRecipes = Array.isArray(req.body?.recipes) ? req.body.recipes.slice(0, 20) : [];
  const rows = rawRecipes
    .map((item: unknown) => buildSavedRecipeRow(item, authUser.uid))
    .filter((row: SavedRecipeRow | null): row is SavedRecipeRow => row !== null);

  try {
    const { error: profileError } = await upsertSupabaseUserProfile(authUser);
    if (profileError) {
      if (isSupabaseMissingTableError(profileError)) {
        return res.status(503).json({
          configured: false,
          code: 'SUPABASE_TABLES_MISSING',
          error: 'Supabase tables are not initialized yet.',
        });
      }
      console.error('[Supabase] Profile sync error:', profileError);
      return res.status(500).json({ error: 'Failed to sync saved recipes.' });
    }

    if (rows.length > 0) {
      const { error: upsertError } = await supabase
        .from('saved_recipes')
        .upsert(rows, { onConflict: 'owner_id,id' });
      if (upsertError) {
        if (isSupabaseMissingTableError(upsertError)) {
          return res.status(503).json({
            configured: false,
            code: 'SUPABASE_TABLES_MISSING',
            error: 'Supabase tables are not initialized yet.',
          });
        }
        console.error('[Supabase] Sync upsert error:', upsertError);
        return res.status(500).json({ error: 'Failed to sync saved recipes.' });
      }
    }

    const { data, error: fetchError } = await supabase
      .from('saved_recipes')
      .select('*')
      .eq('owner_id', authUser.uid)
      .order('created_at', { ascending: false })
      .limit(100);

    if (fetchError) {
      console.error('[Supabase] Sync reload error:', fetchError);
      return res.status(500).json({ error: 'Failed to load synced recipes.' });
    }

    const recipes = ((data || []) as SavedRecipeRow[]).map(hydrateRecipeFromRow);
    return res.json({ configured: true, recipes });
  } catch (err) {
    console.error('[Supabase] Unexpected POST /api/saved-recipes/sync error:', err);
    return res.status(500).json({ error: 'Failed to sync saved recipes.' });
  }
});

app.delete('/api/saved-recipes/:id', requireServerAuth, async (req: AuthenticatedRequest, res) => {
  if (!isSupabaseConfigured()) {
    return res.status(503).json({
      configured: false,
      code: 'SUPABASE_NOT_CONFIGURED',
      error: 'Supabase environment variables are not configured on the server.',
    });
  }

  const supabase = getSupabaseAdmin();
  const authUser = req.authUser!;
  if (!supabase) {
    return res.status(503).json({ configured: false, error: 'Supabase client unavailable.' });
  }

  const id = String(req.params.id || '').trim();
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(id)) {
    return res.status(400).json({ error: 'Invalid recipe identifier.' });
  }

  try {
    const { error } = await supabase
      .from('saved_recipes')
      .delete()
      .eq('owner_id', authUser.uid)
      .eq('id', id);

    if (error) {
      if (isSupabaseMissingTableError(error)) {
        return res.status(503).json({
          configured: false,
          code: 'SUPABASE_TABLES_MISSING',
          error: 'Supabase tables are not initialized yet.',
        });
      }
      console.error('[Supabase] Delete recipe error:', error);
      return res.status(500).json({ error: 'Failed to remove saved recipe.' });
    }

    return res.json({ configured: true, deletedId: id });
  } catch (err) {
    console.error('[Supabase] Unexpected DELETE /api/saved-recipes/:id error:', err);
    return res.status(500).json({ error: 'Failed to remove saved recipe.' });
  }
});

// Health check
app.get(['/api/health', '/health'], (req, res) => {
  res.json({
    status: 'ok',
    engine: 'Google Gemini Native',
    database: isSupabaseConfigured() ? 'Supabase' : 'Local Fallback',
    geminiKeyConfigured: Boolean(process.env.GEMINI_API_KEY),
    time: new Date().toISOString(),
  });
});

app.get('/api/test-gemini', async (req, res) => {
  try {
    const keyConfigured = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim());
    if (!keyConfigured) {
      return res.status(400).json({
        success: false,
        message: 'GEMINI_API_KEY is not configured in environment.',
      });
    }

    // Test a fast culinary prompt with gemini-3.1-flash-lite
    const resp = await ai.models.generateContent({
      model: 'gemini-3.1-flash-lite',
      contents: 'Generate 1 quick test recipe for "ကြက်သား" in JSON format: {"recipeName": "...", "cookingTime": "15 min", "calories": 250}',
      config: {
        responseMimeType: 'application/json',
        abortSignal: AbortSignal.timeout(15000),
      },
    });

    const parsed = safeParseJson(resp.text) || { raw: resp.text };
    res.json({
      success: true,
      model: 'gemini-3.1-flash-lite',
      keyConfigured: true,
      recipeTest: parsed,
      timestamp: new Date().toISOString(),
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      status: err?.status,
      error: err?.message || String(err),
    });
  }
});

async function startServer() {
  const isProduction = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Kitchen Chef AI server running at http://0.0.0.0:${PORT}`);
  });
}

if (!process.env.VERCEL) {
  startServer();
}

export default app;
