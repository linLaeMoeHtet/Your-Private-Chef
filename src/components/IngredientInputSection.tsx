import React, { useState, useRef, useMemo, useEffect, useCallback } from 'react';
import {
  Camera,
  Upload,
  Plus,
  X,
  Check,
  ChevronDown,
  ChevronUp,
  Loader2,
  AlertCircle,
  Clock,
  Users,
  ShieldAlert,
  Sparkles,
  UtensilsCrossed,
  Play,
  ArrowRight,
  Shuffle,
  Flame,
  Heart,
  Zap,
  Leaf,
} from 'lucide-react';
import { SAMPLE_PRESETS, POPULAR_INGREDIENTS, DEFAULT_PANTRY_STAPLES, SamplePreset } from '../data/samplePresets';
import {
  GUIDED_STYLES,
  GuidedPersonaId,
  GuidedStyleId,
  findMatchingGuidedDishes,
} from '../data/guidedRecipes';
import { GuidedDropdowns } from './GuidedDropdowns';
import { DetectedIngredient, Recipe, SupportedLanguage } from '../types';
import { getUIText } from '../utils/translations';
import { checkFoodConflicts } from '../utils/foodConflicts';

export type FlavorMoodId = 'comfort' | 'spicy' | 'quick' | 'crispy' | 'fresh';
export type CookingFormatId = 'any-pan' | 'rice-cooker' | 'with-rice' | 'noodle-bowl';

const FLAVOR_MOODS: {
  id: FlavorMoodId;
  labelMy: string;
  labelEn: string;
  descMy: string;
  descEn: string;
  promptHint: string;
  icon: 'heart' | 'flame' | 'zap' | 'sparkles' | 'leaf';
}[] = [
  {
    id: 'comfort',
    labelMy: 'အိမ်ချက် နွေးနွေးထွေးထွေး',
    labelEn: 'Comfort & Cozy',
    descMy: 'ဟင်းရည်ချိုချို အနှစ်စိမ့်စိမ့်',
    descEn: 'Warm broths & rich sauces',
    promptHint: 'Comforting home-style warm meal',
    icon: 'heart',
  },
  {
    id: 'spicy',
    labelMy: 'ချဉ်ငံစပ် စိတ်ကြိုက်',
    labelEn: 'Spicy & Zesty',
    descMy: 'ငရုတ်သီး သံပရာနဲ့ အရသာပြင်းပြင်း',
    descEn: 'Bold chili, garlic & lime punch',
    promptHint: 'Bold, spicy, zesty flavor profile',
    icon: 'flame',
  },
  {
    id: 'quick',
    labelMy: '၁၅ မိနစ် အမြန်ချက်',
    labelEn: '15-Min Dash',
    descMy: 'အိုးခွက်နည်းနည်းနဲ့ မြန်မြန်ဆန်ဆန်',
    descEn: 'Minimal prep, minimal cleanup',
    promptHint: 'Fast 15-minute easy cooking, minimal dishes',
    icon: 'zap',
  },
  {
    id: 'crispy',
    labelMy: 'ကြွပ်ကြွပ်ရွရွ မွှေးကြိုင်',
    labelEn: 'Crispy & Savory',
    descMy: 'ကြက်သွန်ဖြူမွှေးမွှေး ကြော်ချက်',
    descEn: 'Golden pan-sear & aromatic crisp',
    promptHint: 'Crispy texture and fragrant golden sear',
    icon: 'sparkles',
  },
  {
    id: 'fresh',
    labelMy: 'ပေါ့ပေါ့ပါးပါး ကျန်းမာရေး',
    labelEn: 'Light & Fresh',
    descMy: 'ဆီနည်းနည်း ဟင်းသီးဟင်းရွက်စုံ',
    descEn: 'Clean herbs & light balance',
    promptHint: 'Light, herb-forward, healthy low-oil cooking',
    icon: 'leaf',
  },
];

const COOKING_FORMATS: {
  id: CookingFormatId;
  labelMy: string;
  labelEn: string;
  promptHint: string;
}[] = [
  { id: 'any-pan', labelMy: 'ပုံမှန် ဒယ်အိုး / ဟင်းအိုး', labelEn: 'Any Pan / Pot', promptHint: '' },
  {
    id: 'rice-cooker',
    labelMy: 'ထမင်းပေါင်းအိုး ၁ အိုးတည်း',
    labelEn: 'One-Pot / Rice Cooker',
    promptHint: 'One-pot or rice-cooker friendly method',
  },
  {
    id: 'with-rice',
    labelMy: 'ထမင်းဖြူနဲ့ မြိန်မြိန်',
    labelEn: 'Pair With Warm Rice',
    promptHint: 'Savory dish meant to pair wonderfully with steamed rice',
  },
  {
    id: 'noodle-bowl',
    labelMy: 'ခေါက်ဆွဲ / ဟင်းရည်ပွဲ',
    labelEn: 'One-Bowl Noodle / Soup',
    promptHint: 'Comforting one-bowl noodle or soup presentation',
  },
];

interface IngredientInputSectionProps {
  language: SupportedLanguage;
  onGenerate: (payload: {
    ingredients: string[];
    pantryStaples: string[];
    imageBase64?: string;
    cuisineType: string;
    countryOrigin: string;
    cookingTimeMax: string;
    servings: number;
    dietary: string;
    cookingPersona?: 'student' | 'homemaker';
  }) => void;
  isLoading: boolean;
  loadingMessage: string;
  triggerPhotoUploadCount?: number;
  triggerMysteryCount?: number;
  triggerRemixCount?: number;
  syncedCountryOrigin?: string;
  syncedCuisineType?: string;
  cookingPersona?: 'student' | 'homemaker';
  customKicker?: string;
  customTitle?: string;
  customSubtitle?: string;
  defaultServings?: number;
  hideGuidedSelectors?: boolean;
  layoutMode?: 'split' | 'compact';
  onSelectMatchedRecipe?: (recipe: Recipe) => void;
  onCookMatchedRecipe?: (recipe: Recipe) => void;
}

export const IngredientInputSection: React.FC<IngredientInputSectionProps> = ({
  language,
  onGenerate,
  isLoading,
  loadingMessage,
  triggerPhotoUploadCount = 0,
  triggerMysteryCount = 0,
  triggerRemixCount = 0,
  syncedCountryOrigin,
  syncedCuisineType,
  cookingPersona,
  customKicker,
  customTitle,
  customSubtitle,
  defaultServings,
  hideGuidedSelectors = false,
  layoutMode = 'compact',
  onSelectMatchedRecipe,
  onCookMatchedRecipe,
}) => {
  const isMy = language === 'my';
  const isSplit = layoutMode === 'split';

  // Selected items & custom input
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isAnalyzingPhoto, setIsAnalyzingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [detectedPhotoItems, setDetectedPhotoItems] = useState<DetectedIngredient[]>([]);
  const [activePresetId, setActivePresetId] = useState<string | null>(null);

  // Creative mood, cooking format & preferences
  const [flavorMood, setFlavorMood] = useState<FlavorMoodId | null>(null);
  const [cookingFormat, setCookingFormat] = useState<CookingFormatId>('any-pan');
  const [countryOrigin, setCountryOrigin] = useState(syncedCountryOrigin || 'all');
  const [cuisineType, setCuisineType] = useState(syncedCuisineType || 'အားလုံး');
  const [activePersona, setActivePersona] = useState<GuidedPersonaId | undefined>(cookingPersona);
  const [cookingTimeMax, setCookingTimeMax] = useState('မည်သည့်အချိန်မဆို');
  const [servings, setServings] = useState(defaultServings || 2);
  const [customChefNote, setCustomChefNote] = useState('');
  const [isLowCalorieOnly, setIsLowCalorieOnly] = useState(false);

  // Pantry staples
  const [pantryStaples, setPantryStaples] = useState<string[]>(
    DEFAULT_PANTRY_STAPLES.filter((p) => p.checked).map((p) => p.nameMy)
  );
  const [showPantryAccordion, setShowPantryAccordion] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (syncedCountryOrigin) {
      setCountryOrigin(syncedCountryOrigin);
    }
  }, [syncedCountryOrigin]);

  useEffect(() => {
    if (syncedCuisineType) {
      setCuisineType(syncedCuisineType);
    }
  }, [syncedCuisineType]);

  useEffect(() => {
    if (cookingPersona !== undefined) {
      setActivePersona(cookingPersona);
    }
  }, [cookingPersona]);

  useEffect(() => {
    if (defaultServings) {
      setServings(defaultServings);
    }
  }, [defaultServings]);

  useEffect(() => {
    if (triggerPhotoUploadCount > 0) {
      fileInputRef.current?.click();
    }
  }, [triggerPhotoUploadCount]);

  // Mystery Basket ("Surprise Me") logic
  const handleMysteryBasket = useCallback(() => {
    const pool = SAMPLE_PRESETS.filter((p) => p.id !== activePresetId);
    const picked = pool[Math.floor(Math.random() * pool.length)] || SAMPLE_PRESETS[0];
    const moodChoices: FlavorMoodId[] = ['comfort', 'spicy', 'quick', 'crispy', 'fresh'];
    const randomMood = moodChoices[Math.floor(Math.random() * moodChoices.length)];

    setActivePresetId(picked.id);
    setIngredients(isMy ? picked.ingredients : picked.ingredientsEn || picked.ingredients);
    if (!hideGuidedSelectors) {
      setCountryOrigin(picked.country || 'all');
      setCuisineType(picked.cuisine);
    }
    setFlavorMood(randomMood);
    setIsLowCalorieOnly(randomMood === 'fresh');
  }, [activePresetId, hideGuidedSelectors, isMy]);

  useEffect(() => {
    if (triggerMysteryCount > 0) {
      handleMysteryBasket();
    }
  }, [triggerMysteryCount, handleMysteryBasket]);

  // Real-time food incompatibility / clash detector
  const liveFoodConflicts = useMemo(() => {
    return checkFoodConflicts(ingredients, language);
  }, [ingredients, language]);

  const selectedStyleId: GuidedStyleId | null = useMemo(() => {
    const matched = GUIDED_STYLES.find((s) => s.generatorCuisineType === cuisineType);
    return matched ? matched.id : null;
  }, [cuisineType]);

  // Instant curated recipe suggestions as options & flavor moods are toggled
  const liveMatchedDishes = useMemo(() => {
    if (!isSplit || ingredients.length === 0) return [];
    return findMatchingGuidedDishes({
      ingredients,
      countryId: countryOrigin,
      styleId: selectedStyleId,
      personaId: activePersona || null,
      lowCalorieOnly: isLowCalorieOnly,
      flavorMood,
      limit: 4,
    });
  }, [isSplit, ingredients, countryOrigin, selectedStyleId, activePersona, isLowCalorieOnly, flavorMood]);

  // Grouped ingredient shelves for 1-tap option picking
  const ingredientCategories = useMemo(() => {
    return [
      {
        id: 'meat',
        titleMy: 'အသား၊ ငါးနှင့် ဥ',
        titleEn: 'Proteins & Eggs',
        items: POPULAR_INGREDIENTS.filter((i) => i.category === 'meat'),
      },
      {
        id: 'veg',
        titleMy: 'ဟင်းသီးဟင်းရွက်',
        titleEn: 'Vegetables & Greens',
        items: POPULAR_INGREDIENTS.filter((i) => i.category === 'veg'),
      },
      {
        id: 'aromatic',
        titleMy: 'အမွှေးအကြိုင်နှင့် ဟင်းခတ်',
        titleEn: 'Herbs & Aromatics',
        items: POPULAR_INGREDIENTS.filter((i) => i.category === 'aromatic'),
      },
    ];
  }, []);

  const buildActiveDietaryString = useCallback(
    (extraTwist?: string) => {
      const moodMeta = FLAVOR_MOODS.find((m) => m.id === flavorMood);
      const formatMeta = COOKING_FORMATS.find((f) => f.id === cookingFormat);
      const parts = [
        isLowCalorieOnly
          ? 'Low Calorie Diet Mode, strictly under 350 kcal per serving, minimal oil, steamed or clear broth.'
          : '',
        moodMeta ? moodMeta.promptHint : '',
        formatMeta?.promptHint || '',
        customChefNote.trim(),
        extraTwist || '',
      ].filter(Boolean);
      return parts.join(' | ');
    },
    [cookingFormat, customChefNote, flavorMood, isLowCalorieOnly]
  );

  // Allow CookTogetherPage "Remix Twist" button to trigger a creative variation immediately
  const lastRemixHandledRef = useRef(0);
  useEffect(() => {
    if (triggerRemixCount > lastRemixHandledRef.current) {
      lastRemixHandledRef.current = triggerRemixCount;
      if (ingredients.length > 0 || selectedImage) {
        onGenerate({
          ingredients,
          pantryStaples,
          imageBase64: selectedImage || undefined,
          cuisineType,
          countryOrigin,
          cookingTimeMax,
          servings,
          dietary: buildActiveDietaryString('Create fresh, inventive variations different from standard classics.'),
          cookingPersona: activePersona,
        });
      }
    }
  }, [
    triggerRemixCount,
    ingredients,
    selectedImage,
    pantryStaples,
    cuisineType,
    countryOrigin,
    cookingTimeMax,
    servings,
    activePersona,
    buildActiveDietaryString,
    onGenerate,
  ]);

  // Toggle option on/off
  const handleToggleIngredientOption = (itemName: string) => {
    setActivePresetId(null);
    setIngredients((prev) =>
      prev.includes(itemName)
        ? prev.filter((i) => i !== itemName)
        : [...prev, itemName]
    );
  };

  // Add custom typed ingredient
  const handleAddIngredient = (itemToAdd?: string) => {
    const text = (itemToAdd || inputValue).trim();
    if (!text) return;

    setActivePresetId(null);
    if (!ingredients.includes(text)) {
      setIngredients((prev) => [...prev, text]);
    }
    if (!itemToAdd) {
      setInputValue('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      handleAddIngredient();
    }
  };

  const handleRemoveIngredient = (indexToRemove: number) => {
    setActivePresetId(null);
    setIngredients((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  // Handle Photo selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setPhotoError(null);
    if (!file.type.startsWith('image/')) {
      setPhotoError(isMy ? 'ကျေးဇူးပြု၍ ဓာတ်ပုံဖိုင်ကိုသာ ရွေးချယ်ပေးပါ' : 'Please select an image file');
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setPhotoError(isMy ? 'ဓာတ်ပုံအရွယ်အစား ၁၅MB ထက်မကျော်ရပါ' : 'Image size must be under 15MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      setSelectedImage(base64);
      analyzePhoto(base64);
    };
    reader.onerror = () => {
      setPhotoError(isMy ? 'ဓာတ်ပုံဖတ်ရှုရာတွင် အမှားဖြစ်ပေါ်ခဲ့သည်' : 'Failed to read image');
    };
    reader.readAsDataURL(file);
  };

  // Quick Analyze photo to extract ingredients
  const analyzePhoto = async (base64Img: string) => {
    try {
      setIsAnalyzingPhoto(true);
      setPhotoError(null);

      const res = await fetch('/api/recipe/analyze-photo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: base64Img }),
      });

      if (!res.ok) {
        throw new Error('Failed to analyze photo');
      }

      const data = await res.json();
      if (data.detectedIngredients && Array.isArray(data.detectedIngredients)) {
        setDetectedPhotoItems(data.detectedIngredients);
        const newItems = data.detectedIngredients
          .map((item: any) => item.nameMy || item.nameEn)
          .filter(Boolean);

        setIngredients((prev) => {
          const merged = new Set([...prev, ...newItems]);
          return Array.from(merged);
        });
      }
    } catch (err: any) {
      console.warn('Auto analyze photo error:', err);
    } finally {
      setIsAnalyzingPhoto(false);
    }
  };

  const handleClearImage = () => {
    setSelectedImage(null);
    setDetectedPhotoItems([]);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
  };

  // Toggle pantry staple
  const handleTogglePantryStaple = (item: string) => {
    setPantryStaples((prev) =>
      prev.includes(item) ? prev.filter((p) => p !== item) : [...prev, item]
    );
  };

  // Load sample preset
  const handleApplyPreset = (preset: SamplePreset) => {
    setActivePresetId(preset.id);
    setIngredients(isMy ? preset.ingredients : preset.ingredientsEn || preset.ingredients);
    if (!hideGuidedSelectors) {
      if (preset.country) {
        setCountryOrigin(preset.country);
      }
      setCuisineType(preset.cuisine);
    }
  };

  const handleSelectFlavorMood = (moodId: FlavorMoodId) => {
    const next = flavorMood === moodId ? null : moodId;
    setFlavorMood(next);
    if (next === 'quick') {
      setCookingTimeMax('၁၅ မိနစ်အောက်');
    } else if (next === 'fresh') {
      setIsLowCalorieOnly(true);
    } else if (flavorMood === 'fresh') {
      setIsLowCalorieOnly(false);
    }
  };

  // Trigger recipe generation
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (ingredients.length === 0 && !selectedImage) {
      return;
    }

    onGenerate({
      ingredients,
      pantryStaples,
      imageBase64: selectedImage || undefined,
      cuisineType,
      countryOrigin,
      cookingTimeMax,
      servings,
      dietary: buildActiveDietaryString(),
      cookingPersona: activePersona,
    });
  };

  const timeOptions = [
    { id: 'မည်သည့်အချိန်မဆို', labelMy: 'မည်သည့်အချိန်မဆို', labelEn: 'Any Time' },
    { id: '၁၅ မိနစ်အောက်', labelMy: '၁၅ မိနစ်အောက် (အမြန်)', labelEn: 'Under 15 mins' },
    { id: '၃၀ မိနစ်အောက်', labelMy: '၃၀ မိနစ်အောက်', labelEn: 'Under 30 mins' },
    { id: '၄၅ မိနစ်အောက်', labelMy: '၄၅ မိနစ်အောက်', labelEn: 'Under 45 mins' },
  ];

  const getMoodIcon = (icon: string, active: boolean) => {
    const cls = `w-3.5 h-3.5 shrink-0 ${active ? 'text-[#E5A33B]' : 'text-[#8A673D]'}`;
    switch (icon) {
      case 'heart':
        return <Heart className={cls} />;
      case 'flame':
        return <Flame className={cls} />;
      case 'zap':
        return <Zap className={cls} />;
      case 'leaf':
        return <Leaf className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-[#8FD3A8]' : 'text-[#3F624D]'}`} />;
      default:
        return <Sparkles className={cls} />;
    }
  };

  // Shared Quick Baskets Strip + Surprise Me button
  const renderQuickBaskets = () => (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="ivory-label">
          {isMy ? 'အမြန်ရွေးနိုင်တဲ့ ဟင်းအတွဲလေးများ (1-Click Combos)' : 'Quick Pantry Combos'}
        </span>
        <button
          type="button"
          onClick={handleMysteryBasket}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E5A33B]/20 hover:bg-[#E5A33B]/35 text-[#2C2621] border border-[#E5A33B]/60 text-xs font-bold transition-colors cursor-pointer"
        >
          <Shuffle className="w-3.5 h-3.5 text-[#8A673D] shrink-0" />
          <span>{isMy ? 'စားဖိုမှူး စိတ်ကြိုက် ရွေးပေးမယ်' : 'Surprise Me'}</span>
        </button>
      </div>
      <div className="flex gap-2.5 overflow-x-auto pb-1 scrollbar-none">
        {SAMPLE_PRESETS.map((preset) => {
          const isCurrent = activePresetId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleApplyPreset(preset)}
              className={`shrink-0 text-left rounded-lg p-3 border transition-all cursor-pointer min-w-[190px] max-w-[230px] ${
                isCurrent
                  ? 'bg-[#2C2621] text-[#FFFFF0] border-[#2C2621] shadow-sm'
                  : 'bg-[#FFFFF0] hover:bg-[#C19A6B]/12 border-[#2C2621]/12 hover:border-[#C19A6B] text-[#2C2621]'
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm">{preset.countryFlag || preset.imageEmoji}</span>
                <span className="text-xs font-semibold truncate">
                  {isMy ? preset.titleMy : preset.titleEn}
                </span>
              </div>
              <p className={`text-[11px] truncate ${isCurrent ? 'text-[#C19A6B]' : 'text-[#2C2621]/60'}`}>
                {(isMy ? preset.ingredients : preset.ingredientsEn || preset.ingredients).slice(0, 3).join(' · ')}
                {preset.ingredients.length > 3 ? ` +${preset.ingredients.length - 3}` : ''}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );

  // Creative Flavor Mood Selector
  const renderFlavorMoods = () => (
    <div className="space-y-2.5 pt-4 border-t border-[#2C2621]/10">
      <div className="flex items-center justify-between gap-2">
        <span className="ivory-label">
          {isMy ? 'ဒီနေ့ ဘယ်လိုအရသာလေး စားချင်လဲ (Flavor Mood)' : 'What Flavor Mood Are You In?'}
        </span>
        {flavorMood && (
          <button
            type="button"
            onClick={() => setFlavorMood(null)}
            className="text-[11px] font-semibold text-[#2C2621]/60 hover:text-[#2C2621] underline cursor-pointer"
          >
            {isMy ? 'ပုံမှန်ထားမယ်' : 'Reset mood'}
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {FLAVOR_MOODS.map((mood) => {
          const active = flavorMood === mood.id;
          return (
            <button
              key={mood.id}
              type="button"
              onClick={() => handleSelectFlavorMood(mood.id)}
              className={`p-2.5 rounded-xl border text-left transition-colors duration-150 cursor-pointer flex flex-col justify-between gap-1 min-h-[72px] ${
                active
                  ? 'bg-[#2C2621] text-[#FFFFF0] border-[#2C2621] shadow-sm'
                  : 'bg-white/75 hover:bg-[#C19A6B]/12 text-[#2C2621] border-[#2C2621]/15 hover:border-[#C19A6B]'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                {getMoodIcon(mood.icon, active)}
                {active && <Check className="w-3 h-3 text-[#E5A33B] shrink-0" />}
              </div>
              <div>
                <span className="text-[11px] font-bold block leading-snug">
                  {isMy ? mood.labelMy : mood.labelEn}
                </span>
                <span className={`text-[10px] block line-clamp-1 mt-0.5 ${active ? 'text-[#C19A6B]' : 'text-[#2C2621]/55'}`}>
                  {isMy ? mood.descMy : mood.descEn}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );

  // Shared Categorized Tap-to-Flip Ingredient Cards
  const renderIngredientOptionShelves = () => {
    const getCategoryMicroLabel = (categoryId: string) => {
      switch (categoryId) {
        case 'meat':
          return isMy ? 'အသား · ဥ' : 'Protein';
        case 'veg':
          return isMy ? 'ဟင်းရွက်' : 'Produce';
        case 'aromatic':
          return isMy ? 'အမွှေးအကြိုင်' : 'Aromatic';
        default:
          return isMy ? 'ပစ္စည်း' : 'Pantry';
      }
    };

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="ivory-label block">
              {isMy
                ? 'ကိုယ့်မှာရှိတဲ့ ပစ္စည်းတွေကို နှိပ်ပြီး ရွေးပါ (Tap to Pick)'
                : 'Tap What You Have in Your Kitchen'}
            </span>
            <p className="text-[11px] text-[#2C2621]/55 mt-0.5">
              {isMy
                ? 'ကတ်လေးတွေကို နှိပ်လှန်ပြီး မီးဖိုချောင် ခြင်းထဲ ထည့်နိုင်ပါတယ်'
                : 'Tap any card to flip it into your kitchen tray'}
            </p>
          </div>
          {ingredients.length > 0 && (
            <span className="text-[11px] font-mono tabular-nums text-[#8A673D] font-semibold">
              {ingredients.length} {isMy ? 'မျိုး ရွေးထားသည်' : 'selected'}
            </span>
          )}
        </div>

        <div className="space-y-5">
          {ingredientCategories.map((cat) => (
            <div key={cat.id} className="space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-[#2C2621]/80">
                  {isMy ? cat.titleMy : cat.titleEn}
                </p>
                <span className="text-[10px] font-mono tabular-nums text-[#2C2621]/45">
                  {cat.items.filter((i) => ingredients.includes(i.nameMy) || ingredients.includes(i.nameEn)).length}/
                  {cat.items.length}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-2.5">
                {cat.items.map((item) => {
                  const optionValue = isMy ? item.nameMy : item.nameEn;
                  const isSelected =
                    ingredients.includes(item.nameMy) || ingredients.includes(item.nameEn);
                  const primaryLabel = isMy ? item.nameMy : item.nameEn;
                  const secondaryLabel = isMy ? item.nameEn : item.nameMy;
                  const microTag = getCategoryMicroLabel(cat.id);

                  return (
                    <button
                      key={item.nameEn}
                      type="button"
                      aria-pressed={isSelected}
                      aria-label={`${primaryLabel} (${secondaryLabel}) — ${
                        isSelected
                          ? isMy
                            ? 'ရွေးထားပြီး၊ ပြန်ဖြုတ်ရန် နှိပ်ပါ'
                            : 'selected, tap to remove'
                          : isMy
                          ? 'ထည့်ရန် နှိပ်ပါ'
                          : 'tap to add'
                      }`}
                      onClick={() => handleToggleIngredientOption(optionValue)}
                      className="flip-card-scene group relative w-full h-[88px] text-left cursor-pointer rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C19A6B]"
                    >
                      <div
                        className={`flip-card-inner w-full h-full rounded-xl ${
                          isSelected ? 'flip-card-flipped' : ''
                        }`}
                      >
                        {/* Front Face (Unpicked) */}
                        <div className="flip-card-face flip-card-front rounded-xl p-2.5 sm:p-3 bg-[#FFFFF0] group-hover:bg-white border border-[#2C2621]/14 group-hover:border-[#C19A6B] shadow-[0_1px_2px_rgba(44,38,33,0.05)] flex flex-col justify-between transition-colors">
                          <div className="flex items-center justify-between gap-1">
                            <span
                              className={`text-[10px] text-[#8A673D]/85 truncate ${
                                isMy ? 'font-sans font-medium' : 'font-mono uppercase tracking-wider'
                              }`}
                            >
                              {microTag}
                            </span>
                            <span className="w-5 h-5 rounded-md bg-[#2C2621]/6 group-hover:bg-[#E5A33B]/25 flex items-center justify-center text-[#2C2621]/70 shrink-0 transition-colors">
                              <Plus className="w-3 h-3" />
                            </span>
                          </div>
                          <div className="min-w-0">
                            <span className="block text-xs sm:text-[13px] font-bold text-[#2C2621] leading-snug truncate">
                              {primaryLabel}
                            </span>
                            <span className="block text-[10px] text-[#2C2621]/50 leading-normal truncate">
                              {secondaryLabel}
                            </span>
                          </div>
                        </div>

                        {/* Back Face (Flipped / Picked) */}
                        <div className="flip-card-face flip-card-back rounded-xl p-2.5 sm:p-3 bg-[#2C2621] text-[#FFFFF0] border border-[#E5A33B]/75 shadow-sm flex flex-col justify-between">
                          <div className="flex items-center justify-between gap-1">
                            <span
                              className={`text-[10px] text-[#E5A33B] truncate ${
                                isMy ? 'font-sans font-semibold' : 'font-mono uppercase tracking-wider'
                              }`}
                            >
                              {isMy ? 'ခြင်းထဲထည့်ပြီး' : 'In Tray'}
                            </span>
                            <span className="w-5 h-5 rounded-md bg-[#E5A33B] text-[#2C2621] flex items-center justify-center shrink-0">
                              <Check className="w-3 h-3 stroke-[2.75]" />
                            </span>
                          </div>
                          <div className="min-w-0">
                            <span className="block text-xs sm:text-[13px] font-bold text-[#FFFFF0] leading-snug truncate">
                              {primaryLabel}
                            </span>
                            <span className="block text-[10px] text-[#C19A6B] leading-normal truncate">
                              {isMy ? 'ပြန်ဖြုတ်ရန် နှိပ်ပါ' : 'Tap to remove'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Shared Custom Text + Camera / Photo Bar
  const renderCustomAndPhotoInput = () => (
    <div className="pt-4 border-t border-[#2C2621]/10 space-y-3">
      <span className="ivory-label block">
        {isMy
          ? 'အပေါ်မှာ မပါသေးတဲ့ ပစ္စည်း ထပ်ထည့်မယ် / ဓာတ်ပုံရိုက်တင်မယ်'
          : 'Add Anything Else or Snap a Kitchen Photo'}
      </span>

      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <input
            id="ingredient-text-input"
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={getUIText('inputPlaceholder', language)}
            className="w-full text-xs sm:text-sm px-4 py-2.5 rounded-lg border border-[#2C2621]/20 focus:border-[#2C2621] focus:outline-none focus:ring-2 focus:ring-[#C19A6B]/30 bg-white/80 text-[#2C2621] placeholder:text-[#2C2621]/40 transition-all min-h-[44px]"
          />
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => handleAddIngredient()}
            disabled={!inputValue.trim()}
            className="px-4 py-2 rounded-lg bg-[#2C2621] hover:bg-[#3f3730] disabled:opacity-35 text-[#FFFFF0] font-semibold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer min-h-[44px] shrink-0"
          >
            <Plus className="w-4 h-4 text-[#C19A6B]" />
            <span>{getUIText('addBtn', language)}</span>
          </button>

          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => cameraInputRef.current?.click()}
            className="px-3.5 py-2 rounded-lg bg-[#FFFFF0] hover:bg-[#C19A6B]/15 text-[#2C2621] border border-[#2C2621]/20 transition-colors flex items-center justify-center gap-1.5 cursor-pointer min-h-[44px] shrink-0"
            title={getUIText('takePhoto', language)}
          >
            <Camera className="w-4 h-4 text-[#C19A6B]" />
            <span className="hidden md:inline text-xs font-semibold">{getUIText('takePhoto', language)}</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-3.5 py-2 rounded-lg bg-[#FFFFF0] hover:bg-[#C19A6B]/15 text-[#2C2621] border border-[#2C2621]/20 transition-colors flex items-center justify-center gap-1.5 cursor-pointer min-h-[44px] shrink-0"
            title={getUIText('uploadPhoto', language)}
          >
            <Upload className="w-4 h-4 text-[#C19A6B]" />
            <span className="hidden md:inline text-xs font-semibold">{getUIText('uploadPhoto', language)}</span>
          </button>
        </div>
      </div>

      {selectedImage && (
        <div className="p-3 rounded-lg bg-[#FFFFF0] border border-[#C19A6B]/50 flex items-center justify-between gap-3 animate-in fade-in">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={selectedImage}
              alt="Kitchen Snapshot"
              className="w-12 h-12 rounded-md object-cover border border-[#2C2621]/15 shrink-0"
            />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#2C2621] truncate">
                {isMy ? 'မီးဖိုချောင် ဓာတ်ပုံ ထည့်သွင်းထားပါသည်' : 'Kitchen Photo Attached'}
              </p>
              {isAnalyzingPhoto ? (
                <div className="flex items-center gap-1.5 text-xs text-[#2C2621]/70 mt-0.5">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#C19A6B]" />
                  <span>{isMy ? 'ပစ္စည်းများကို စကင်န်ဖတ်ရှုနေပါသည်...' : 'Scanning visible food items...'}</span>
                </div>
              ) : (
                <p className="text-[11px] text-[#2C2621]/60">
                  {detectedPhotoItems.length > 0
                    ? isMy
                      ? `ပစ္စည်း ${detectedPhotoItems.length} မျိုး အလိုအလျောက် တွေ့ရှိထားသည်`
                      : `Identified ${detectedPhotoItems.length} items`
                    : isMy
                    ? 'ဟင်းချက်နည်းဖန်တီးရာတွင် ဓာတ်ပုံပါပစ္စည်းများကို ထည့်သွင်းအသုံးပြုပါမည်'
                    : 'Image ready for vision analysis'}
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={handleClearImage}
            className="p-1.5 rounded-md bg-white hover:bg-rose-50 text-[#2C2621]/60 hover:text-rose-700 border border-[#2C2621]/15 transition-colors cursor-pointer shrink-0"
            title="Remove photo"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {photoError && (
        <p className="text-xs text-rose-700 flex items-center gap-1">
          <AlertCircle className="w-3.5 h-3.5" />
          <span>{photoError}</span>
        </p>
      )}
    </div>
  );

  // Shared Food Conflict Banner
  const renderFoodConflicts = () =>
    liveFoodConflicts.length > 0 ? (
      <div className="p-4 rounded-lg bg-rose-50/90 border border-rose-300 text-rose-950 space-y-2 animate-in fade-in duration-200">
        <div className="flex items-center gap-2 text-rose-900 font-bold text-xs sm:text-sm">
          <ShieldAlert className="w-4 h-4 text-rose-700 shrink-0" />
          <span>{getUIText('foodConflictAlertTitle', language)}</span>
        </div>
        {liveFoodConflicts.map((alert, idx) => (
          <div key={idx} className="bg-white/85 p-3 rounded-md border border-rose-200 text-xs space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-rose-900">{alert.title}</span>
              <span className="font-mono text-[10px] font-semibold uppercase text-rose-700">
                {alert.severity} hazard
              </span>
            </div>
            <p className="text-[#2C2621]/80 text-[11px] leading-relaxed">{alert.description}</p>
            <div className="pt-1 text-[10px] text-rose-800 font-semibold">
              {isMy ? 'မတည့်သောပစ္စည်းများ:' : 'Clashing:'} {alert.ingredientsInvolved.join(' · ')}
            </div>
          </div>
        ))}
      </div>
    ) : null;

  // Shared Preferences Section (No Chef Engine!)
  const renderPreferencesBlock = () => (
    <div className="space-y-5">
      {!hideGuidedSelectors && (
        <div className="pt-4 border-t border-[#2C2621]/10">
          <GuidedDropdowns
            language={language}
            selectedCountry={countryOrigin}
            onSelectCountry={(id) => setCountryOrigin(id)}
            selectedStyle={selectedStyleId}
            onSelectStyle={(id) => {
              if (!id) {
                setCuisineType('အားလုံး');
              } else {
                const found = GUIDED_STYLES.find((s) => s.id === id);
                setCuisineType(found ? found.generatorCuisineType : 'အားလုံး');
              }
            }}
            selectedPersona={activePersona || null}
            onSelectPersona={(id) => {
              setActivePersona(id || undefined);
              if (id) {
                setServings(id === 'student' ? 1 : 4);
              }
            }}
            includeAllCountry={true}
            includeAllStyle={true}
            allowClearPersona={true}
            autoAdvance={false}
            stepLabels={false}
          />
        </div>
      )}

      {/* How Are You Cooking Today? + Optional Chef Note */}
      <div className="pt-4 border-t border-[#2C2621]/10 space-y-3">
        <span className="ivory-label block">
          {isMy ? 'ဘယ်လိုပုံစံ ချက်စားမလဲ (Cooking Format)' : 'How Are You Cooking Today?'}
        </span>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {COOKING_FORMATS.map((fmt) => {
            const active = cookingFormat === fmt.id;
            return (
              <button
                key={fmt.id}
                type="button"
                onClick={() => setCookingFormat(fmt.id)}
                className={`px-3 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer text-left min-h-[40px] ${
                  active
                    ? 'bg-[#2C2621] text-[#FFFFF0] border-[#2C2621]'
                    : 'bg-white/75 hover:bg-[#C19A6B]/12 text-[#2C2621]/80 border-[#2C2621]/15'
                }`}
              >
                {isMy ? fmt.labelMy : fmt.labelEn}
              </button>
            );
          })}
        </div>

        <div>
          <input
            type="text"
            value={customChefNote}
            onChange={(e) => setCustomChefNote(e.target.value)}
            placeholder={
              isMy
                ? 'အထူးမှတ်ချက် (ဥပမာ - အစပ်လျှော့မယ်၊ ထမင်းကြော်ပုံစံ၊ မီးဖိုမရှိလို့...)'
                : 'Optional note (e.g., extra spicy, no fish sauce, crispy topping...)'
            }
            className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-[#2C2621]/15 bg-white/75 text-[#2C2621] placeholder:text-[#2C2621]/40 focus:outline-none focus:border-[#2C2621]"
          />
        </div>
      </div>

      {/* Time & Servings (2-column, Chef Engine removed!) */}
      <div className="pt-4 border-t border-[#2C2621]/10 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="text-xs font-semibold text-[#2C2621]/80 mb-1.5 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#C19A6B] shrink-0" />
              <span>{getUIText('cookingTime', language)}</span>
            </label>
            <select
              value={cookingTimeMax}
              onChange={(e) => setCookingTimeMax(e.target.value)}
              className="w-full text-xs sm:text-sm px-3 py-2 rounded-lg border border-[#2C2621]/20 bg-white/80 text-[#2C2621] focus:outline-none focus:border-[#2C2621] min-h-[40px]"
            >
              {timeOptions.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {isMy ? opt.labelMy : opt.labelEn}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-[#2C2621]/80 mb-1.5 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#C19A6B] shrink-0" />
              <span>{getUIText('servings', language)}</span>
            </label>
            <div className="flex rounded-lg border border-[#2C2621]/20 overflow-hidden bg-white/80 min-h-[40px]">
              {[1, 2, 4, 6].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setServings(num)}
                  className={`flex-1 py-1.5 text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center font-mono tabular-nums ${
                    servings === num
                      ? 'bg-[#2C2621] text-[#FFFFF0]'
                      : 'text-[#2C2621]/75 hover:bg-[#2C2621]/5'
                  }`}
                >
                  {num}
                  {isMy ? ' ဦး' : ''}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Pantry Staples */}
        <div className="bg-[#FFFFF0]/80 rounded-lg border border-[#2C2621]/12 p-3.5 sm:p-4">
          <button
            type="button"
            onClick={() => setShowPantryAccordion(!showPantryAccordion)}
            className="w-full flex items-center justify-between text-left cursor-pointer min-h-[34px]"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs sm:text-sm font-semibold text-[#2C2621]">
                {getUIText('pantryStaplesTitle', language)}
              </span>
              <span className="text-xs font-mono tabular-nums text-[#2C2621]/60">
                · {pantryStaples.length} {isMy ? 'မျိုး' : 'selected'}
              </span>
            </div>
            <div className="text-[#2C2621]/70 flex items-center gap-1 text-xs shrink-0 font-semibold">
              <span>{showPantryAccordion ? (isMy ? 'ပိတ်မယ်' : 'Hide') : isMy ? 'ရွေးမယ်' : 'Configure'}</span>
              {showPantryAccordion ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </div>
          </button>

          {showPantryAccordion && (
            <div className="mt-3 pt-3 border-t border-[#2C2621]/10 animate-in fade-in duration-150">
              <p className="text-xs text-[#2C2621]/65 mb-2.5 leading-relaxed">
                {isMy
                  ? 'အိမ်တိုင်းမှာ ပုံမှန်ရှိတတ်တဲ့ ဆီ၊ ဆား၊ ကြက်သွန် စတာတွေကို ထည့်တွက်ပြီး ချက်နည်းရှာပေးပါမယ်။'
                  : 'Common kitchen staples we can assume you already have at home.'}
              </p>
              <div className="flex flex-wrap gap-1.5 sm:gap-2">
                {DEFAULT_PANTRY_STAPLES.map((staple) => {
                  const isChecked = pantryStaples.includes(staple.nameMy);
                  return (
                    <button
                      key={staple.id}
                      type="button"
                      onClick={() => handleTogglePantryStaple(staple.nameMy)}
                      className={`text-xs px-2.5 py-1.5 rounded-md border flex items-center gap-1.5 transition-colors cursor-pointer min-h-[34px] ${
                        isChecked
                          ? 'bg-[#2C2621] text-[#FFFFF0] border-[#2C2621]'
                          : 'bg-white text-[#2C2621]/75 border-[#2C2621]/15 hover:border-[#C19A6B]'
                      }`}
                    >
                      <span
                        className={`w-3.5 h-3.5 rounded-xs flex items-center justify-center text-[10px] ${
                          isChecked ? 'bg-[#C19A6B] text-[#2C2621]' : 'border border-[#2C2621]/30'
                        }`}
                      >
                        {isChecked && '✓'}
                      </span>
                      <span>{isMy ? staple.nameMy : staple.nameEn}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Low-Calorie Diet Switch */}
        <button
          type="button"
          onClick={() => setIsLowCalorieOnly(!isLowCalorieOnly)}
          className={`w-full p-3.5 rounded-lg border flex items-center justify-between gap-3 transition-all cursor-pointer ${
            isLowCalorieOnly
              ? 'bg-[#3F624D]/10 border-[#3F624D] text-[#2C2621]'
              : 'bg-white/60 border-[#2C2621]/12 text-[#2C2621]/85 hover:border-[#C19A6B]'
          }`}
        >
          <div className="flex flex-col text-left">
            <div className="flex items-center gap-2">
              <span className="text-xs sm:text-sm font-semibold text-[#2C2621]">
                {isMy ? 'ကယ်လိုရီနည်းပြီး ပေါ့ပေါ့ပါးပါး ဟင်းတွေပဲ ရှာမယ်' : 'Low-Calorie Healthy Mode'}
              </span>
              <span className="font-mono text-[11px] text-[#3F624D] font-semibold">&lt; 350 kcal</span>
            </div>
            <span className="text-[11px] text-[#2C2621]/60 mt-0.5">
              {isMy
                ? 'ဆီနည်းနည်းနဲ့ ကျန်းမာရေးနဲ့ ညီညွတ်တဲ့ ဟင်းလျာတွေပဲ ရွေးပေးပါမယ်'
                : 'Filters strictly for healthy, low-fat, low-calorie dishes'}
            </span>
          </div>

          <div
            className={`w-5 h-5 rounded flex items-center justify-center text-xs font-bold shrink-0 transition-colors ${
              isLowCalorieOnly ? 'bg-[#3F624D] text-[#FFFFF0]' : 'border border-[#2C2621]/30 text-transparent'
            }`}
          >
            ✓
          </div>
        </button>
      </div>
    </div>
  );

  const activeMoodMeta = FLAVOR_MOODS.find((m) => m.id === flavorMood) || null;
  const activeFormatMeta = COOKING_FORMATS.find((f) => f.id === cookingFormat) || COOKING_FORMATS[0];

  // SPLIT OPTION-PICKING LAYOUT (Dedicated "Let's Cook Something Together!" page)
  if (isSplit) {
    return (
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Option Picker */}
        <div className="lg:col-span-7 ivory-card rounded-xl p-5 sm:p-7 space-y-6">
          {renderQuickBaskets()}
          <div className="pt-4 border-t border-[#2C2621]/10">{renderIngredientOptionShelves()}</div>
          {renderCustomAndPhotoInput()}
          {renderFlavorMoods()}
          {renderPreferencesBlock()}
        </div>

        {/* RIGHT COLUMN: Sticky Kitchen Basket + Instant Live Matches + Primary Generate Button */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-5">
          <div className="ivory-card rounded-xl p-5 sm:p-6 space-y-5">
            {/* Basket Header */}
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#2C2621]/10">
              <div>
                <span className="ivory-label block">
                  {isMy ? 'သင့်မီးဖိုချောင် ခြင်းတောင်း' : 'Your Kitchen Tray'}
                </span>
                <h3 className="text-base sm:text-lg font-bold text-[#2C2621] mt-0.5">
                  {ingredients.length > 0
                    ? isMy
                      ? `ရွေးထားသော ပစ္စည်း ${ingredients.length} မျိုး`
                      : `${ingredients.length} Ingredients Picked`
                    : isMy
                    ? 'ချက်မယ့် ပစ္စည်းများ ရွေးချယ်ပါ'
                    : 'Pick Ingredients to Begin'}
                </h3>
              </div>

              {ingredients.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setIngredients([]);
                    setActivePresetId(null);
                    setFlavorMood(null);
                  }}
                  className="text-xs font-semibold text-[#2C2621]/65 hover:text-rose-700 underline cursor-pointer shrink-0"
                >
                  {isMy ? 'အကုန်ရှင်းမယ်' : 'Clear all'}
                </button>
              )}
            </div>

            {/* Live Meal Vibe Summary Metadata */}
            {(activeMoodMeta || cookingFormat !== 'any-pan') && (
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#8A673D] font-medium">
                {activeMoodMeta && (
                  <span>{isMy ? activeMoodMeta.labelMy : activeMoodMeta.labelEn}</span>
                )}
                {activeMoodMeta && cookingFormat !== 'any-pan' && <span aria-hidden="true">·</span>}
                {cookingFormat !== 'any-pan' && (
                  <span>{isMy ? activeFormatMeta.labelMy : activeFormatMeta.labelEn}</span>
                )}
              </div>
            )}

            {/* Selected Items Chips */}
            {ingredients.length === 0 ? (
              <div className="p-4 rounded-lg border border-dashed border-[#2C2621]/20 bg-[#FFFFF0]/60 text-center space-y-2.5">
                <p className="text-xs text-[#2C2621]/65 leading-relaxed">
                  {isMy
                    ? 'ဘယ်ဘက်က ပစ္စည်းလေးတွေကို နှိပ်ရွေးပါ (သို့) "စားဖိုမှူး စိတ်ကြိုက်" ကို နှိပ်ပြီး ချက်ချင်း စမ်းကြည့်ပါ။'
                    : 'Tap ingredients on the left or press Surprise Me to explore an instant dish combo.'}
                </p>
                <button
                  type="button"
                  onClick={handleMysteryBasket}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2C2621] hover:bg-[#3f3730] text-[#FFFFF0] text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Shuffle className="w-3.5 h-3.5 text-[#E5A33B]" />
                  <span>{isMy ? 'ကျပန်း ဟင်းအတွဲ စမ်းကြည့်မယ်' : 'Try Mystery Combo'}</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {ingredients.map((item, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-[#2C2621] text-[#FFFFF0] animate-in fade-in"
                  >
                    <span>{item}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveIngredient(idx)}
                      className="p-0.5 rounded hover:bg-white/15 text-[#C19A6B] transition-colors cursor-pointer"
                      aria-label={`Remove ${item}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            {/* Food Conflict Alerts */}
            {renderFoodConflicts()}

            {/* Primary Creation CTA */}
            <div className="space-y-2">
              <button
                type="submit"
                disabled={isLoading || (ingredients.length === 0 && !selectedImage)}
                className="w-full py-3.5 px-5 rounded-xl bg-[#E5A33B] hover:bg-[#d6932b] active:scale-[0.99] disabled:opacity-45 text-[#2C2621] font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer disabled:cursor-not-allowed min-h-[48px]"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-[#2C2621] shrink-0" />
                    <span className="truncate">{loadingMessage || getUIText('loadingGenerating', language)}</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-[#2C2621] shrink-0" />
                    <span>
                      {isMy
                        ? 'ရွေးထားတာတွေနဲ့ ဟင်းချက်နည်း ဖန်တီးမည်'
                        : 'Cook Custom Dishes With These'}
                    </span>
                  </>
                )}
              </button>
              <p className="text-[11px] text-center text-[#2C2621]/55 tabular-nums">
                {ingredients.length === 0 && !selectedImage
                  ? isMy
                    ? 'အနည်းဆုံး ပစ္စည်း ၁ မျိုး ရွေးပါ (သို့) ဓာတ်ပုံတင်ပေးပါ'
                    : 'Select at least 1 ingredient or attach a photo'
                  : isMy
                  ? `${servings} ဦးစာ · ${pantryStaples.length} အိမ်သုံးအခြေခံပစ္စည်း ထည့်တွက်ထားသည်`
                  : `Tailored for ${servings} servings · ${pantryStaples.length} pantry staples included`}
              </p>
            </div>

            {/* Instant Live Matched Dishes */}
            {liveMatchedDishes.length > 0 && (
              <div className="pt-4 border-t border-[#2C2621]/12 space-y-3 animate-in fade-in duration-200">
                <div className="flex items-center justify-between">
                  <span className="ivory-label text-[#3F624D]">
                    {isMy ? 'ချက်ချင်း ချက်စားနိုင်မည့် ဟင်းများ' : 'Instant Recipe Matches'}
                  </span>
                  <span className="text-[11px] font-mono tabular-nums text-[#2C2621]/55">
                    {liveMatchedDishes.length} {isMy ? 'မျိုး' : 'ready'}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {liveMatchedDishes.map((dish) => {
                    const calValue = dish.nutrition?.caloriesPerServing || parseInt(dish.estimatedCalories, 10) || 320;
                    return (
                      <div
                        key={dish.id}
                        className="p-3 rounded-lg bg-[#FFFFF0] border border-[#2C2621]/12 hover:border-[#C19A6B] transition-all space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#2C2621]/55">
                              <span>{dish.countryFlag}</span>
                              <span>{isMy ? dish.category : dish.categoryEn}</span>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">{dish.prepTimeMinutes + dish.cookTimeMinutes}m</span>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">{calValue} kcal</span>
                            </div>
                            <h4 className="text-xs sm:text-sm font-bold text-[#2C2621] truncate mt-0.5">
                              {isMy ? dish.titleMy : dish.titleEn}
                            </h4>
                          </div>
                          <span className="text-[10px] font-mono font-bold text-[#3F624D] shrink-0">
                            {dish.pantryMatchScore}%
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          {onSelectMatchedRecipe && (
                            <button
                              type="button"
                              onClick={() => onSelectMatchedRecipe(dish)}
                              className="flex-1 py-1.5 px-2.5 rounded-md border border-[#2C2621]/15 bg-white hover:bg-[#2C2621]/5 text-[11px] font-semibold text-[#2C2621] flex items-center justify-center gap-1 transition-colors cursor-pointer"
                            >
                              <span>{isMy ? 'ကြည့်မယ်' : 'View Steps'}</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          )}
                          {onCookMatchedRecipe && (
                            <button
                              type="button"
                              onClick={() => onCookMatchedRecipe(dish)}
                              className="flex-1 py-1.5 px-2.5 rounded-md bg-[#2C2621] hover:bg-[#3f3730] text-[#FFFFF0] text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                            >
                              <Play className="w-3 h-3 text-[#E5A33B] fill-current" />
                              <span>{isMy ? 'အခုပဲ ချက်မယ်' : 'Cook Now'}</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {ingredients.length > 0 && liveMatchedDishes.length === 0 && (
              <div className="pt-4 border-t border-[#2C2621]/10 flex items-center gap-2.5 text-xs text-[#2C2621]/65">
                <UtensilsCrossed className="w-4 h-4 text-[#C19A6B] shrink-0" />
                <span>
                  {isMy
                    ? 'အထူးပေါင်းစပ်မှု ဖြစ်တဲ့အတွက် အပေါ်က "ဟင်းချက်နည်း ဖန်တီးမည်" ခလုတ်ကို နှိပ်ပြီး ချက်နည်းအသစ် ရယူပါ။'
                    : 'Unique combo! Click "Cook Custom Dishes" above for tailored recipes.'}
                </span>
              </div>
            )}
          </div>
        </aside>
      </form>
    );
  }

  // COMPACT LAYOUT (Used inside StartCookingPage below the 10 dishes)
  return (
    <div className="ivory-card rounded-xl mb-8 transition-all">
      <div className="px-5 py-5 sm:px-8 sm:py-6 border-b border-[#2C2621]/10 bg-[#FFFFF0]/60 rounded-t-xl">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="ivory-label block mb-1.5">
              {customKicker || 'Your Chef · Kitchen Builder'}
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-[#2C2621]">
              {customTitle || getUIText('ingredientsTitle', language)}
            </h2>
          </div>
          <p className="text-xs text-[#2C2621]/65 max-w-sm">
            {customSubtitle ||
              (isMy
                ? 'ကိုယ့်မှာရှိတဲ့ ဟင်းချက်ပစ္စည်းလေးတွေ နှိပ်ရွေးပါ၊ ဒါမှမဟုတ် ဓာတ်ပုံရိုက်တင်ပေးပါ'
                : 'Pick the ingredients you have on hand or snap a quick photo of your fridge.')}
          </p>
        </div>

        <div className="mt-5 pt-4 border-t border-[#2C2621]/10">{renderQuickBaskets()}</div>
      </div>

      <form onSubmit={handleSubmit} className="p-5 sm:p-8 space-y-6">
        {renderIngredientOptionShelves()}
        {renderCustomAndPhotoInput()}
        {renderFlavorMoods()}

        {/* Selected Items Summary */}
        {ingredients.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="ivory-label">
                {isMy ? 'ရွေးထားတဲ့ ပစ္စည်းများ' : 'Selected Pantry Items'}
              </span>
              <button
                type="button"
                onClick={() => {
                  setIngredients([]);
                  setActivePresetId(null);
                }}
                className="text-[11px] text-[#2C2621]/60 hover:text-rose-700 underline cursor-pointer font-medium"
              >
                {isMy ? 'အကုန်ရှင်းမယ်' : 'Clear all'}
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {ingredients.map((item, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-[#2C2621] text-[#FFFFF0] animate-in fade-in"
                >
                  <span>{item}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveIngredient(idx)}
                    className="p-0.5 rounded hover:bg-white/15 text-[#C19A6B] transition-colors cursor-pointer"
                    aria-label={`Remove ${item}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}

        {renderFoodConflicts()}
        {renderPreferencesBlock()}

        {/* Submit Action Button */}
        <div>
          <button
            type="submit"
            disabled={isLoading || (ingredients.length === 0 && !selectedImage)}
            className="w-full py-3.5 px-6 rounded-xl bg-[#E5A33B] hover:bg-[#d6932b] active:scale-[0.99] disabled:opacity-45 text-[#2C2621] font-bold tracking-wide text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer disabled:cursor-not-allowed min-h-[48px]"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-[#2C2621] shrink-0" />
                <span className="truncate">{loadingMessage || getUIText('loadingGenerating', language)}</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-[#2C2621] shrink-0" />
                <span className="uppercase tracking-wider">
                  {isMy ? getUIText('generateButton', language) : 'COOK CUSTOM DISHES'}
                </span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
