import React, { useState, useRef, useMemo } from 'react';
import {
  Camera,
  Upload,
  Plus,
  X,
  Sparkles,
  Flame,
  Check,
  ChevronDown,
  ChevronUp,
  Image as ImageIcon,
  Loader2,
  AlertCircle,
  HelpCircle,
  Clock,
  Users,
  Cpu,
  Globe2,
  ShieldAlert,
} from 'lucide-react';
import { SAMPLE_PRESETS, POPULAR_INGREDIENTS, DEFAULT_PANTRY_STAPLES, SamplePreset } from '../data/samplePresets';
import { DetectedIngredient, SupportedLanguage } from '../types';
import { COUNTRY_OPTIONS, getUIText } from '../utils/translations';
import { checkFoodConflicts } from '../utils/foodConflicts';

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
    model?: string;
  }) => void;
  isLoading: boolean;
  loadingMessage: string;
  selectedModel: string;
  onSelectModel: (model: string) => void;
}

export const IngredientInputSection: React.FC<IngredientInputSectionProps> = ({
  language,
  onGenerate,
  isLoading,
  loadingMessage,
  selectedModel,
  onSelectModel,
}) => {
  const isMy = language === 'my';

  // State
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isAnalyzingPhoto, setIsAnalyzingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [detectedPhotoItems, setDetectedPhotoItems] = useState<DetectedIngredient[]>([]);

  // Filters & options
  const [countryOrigin, setCountryOrigin] = useState('all');
  const [cuisineType, setCuisineType] = useState('အားလုံး');
  const [cookingTimeMax, setCookingTimeMax] = useState('မည်သည့်အချိန်မဆို');
  const [servings, setServings] = useState(2);
  const [dietary, setDietary] = useState('');
  const [isLowCalorieOnly, setIsLowCalorieOnly] = useState(false);

  // Pantry staples
  const [pantryStaples, setPantryStaples] = useState<string[]>(
    DEFAULT_PANTRY_STAPLES.filter((p) => p.checked).map((p) => p.nameMy)
  );
  const [showPantryAccordion, setShowPantryAccordion] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  // Real-time food incompatibility / clash detector
  const liveFoodConflicts = useMemo(() => {
    return checkFoodConflicts(ingredients, language);
  }, [ingredients, language]);

  // Add text ingredient
  const handleAddIngredient = (itemToAdd?: string) => {
    const text = (itemToAdd || inputValue).trim();
    if (!text) return;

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
        body: JSON.stringify({ imageBase64: base64Img, model: selectedModel }),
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
    setIngredients(preset.ingredients);
    if (preset.country) {
      setCountryOrigin(preset.country);
    }
    setCuisineType(preset.cuisine);
  };

  // Trigger recipe generation
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (ingredients.length === 0 && !selectedImage) {
      return;
    }

    const activeDietary = isLowCalorieOnly
      ? `Low Calorie Diet Mode, strictly under 350 kcal per serving, minimal oil, steamed or clear broth. ${dietary}`.trim()
      : dietary;

    onGenerate({
      ingredients,
      pantryStaples,
      imageBase64: selectedImage || undefined,
      cuisineType,
      countryOrigin,
      cookingTimeMax,
      servings,
      dietary: activeDietary,
      model: selectedModel,
    });
  };

  const cuisineOptions = [
    { id: 'အားလုံး', labelMy: 'အားလုံး (All)', labelEn: 'All Cuisines' },
    { id: 'မြန်မာရိုးရာ', labelMy: 'မြန်မာရိုးရာ', labelEn: 'Traditional Myanmar' },
    { id: 'ဆီပြန်ဟင်း', labelMy: 'ဆီပြန်ဟင်း (Curry)', labelEn: 'Rich Curry' },
    { id: 'ဟင်းချို', labelMy: 'ဟင်းချို/ဟင်းခါး', labelEn: 'Soup / Broth' },
    { id: 'အကြော်', labelMy: 'အကြော်အလှော်', labelEn: 'Stir-fry' },
    { id: 'အသုပ်', labelMy: 'အသုပ် (Salad)', labelEn: 'Salad' },
    { id: 'အမြန်ဟင်း', labelMy: 'အမြန်ဟင်း (< ၂၀ မိနစ်)', labelEn: 'Quick (<20 min)' },
    { id: 'သက်သတ်လွတ်', labelMy: 'သက်သတ်လွတ်', labelEn: 'Vegetarian' },
  ];

  const timeOptions = [
    { id: 'မည်သည့်အချိန်မဆို', labelMy: 'မည်သည့်အချိန်မဆို', labelEn: 'Any Time' },
    { id: '၁၅ မိနစ်အောက်', labelMy: '၁၅ မိနစ်အောက် (အမြန်)', labelEn: 'Under 15 mins' },
    { id: '၃၀ မိနစ်အောက်', labelMy: '၃၀ မိနစ်အောက်', labelEn: 'Under 30 mins' },
    { id: '၄၅ မိနစ်အောက်', labelMy: '၄၅ မိနစ်အောက်', labelEn: 'Under 45 mins' },
  ];

  return (
    <div className="bg-white rounded-2xl sm:rounded-3xl shadow-md sm:shadow-lg border border-amber-200/80 overflow-hidden mb-6 sm:mb-8 transition-all">
      {/* Top Banner / Preset suggestions */}
      <div className="bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 p-4 sm:p-6 text-white">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl">👨‍🍳</span>
              <h2 className="text-lg sm:text-2xl font-extrabold tracking-tight">
                {getUIText('ingredientsTitle', language)}
              </h2>
            </div>
            <p className="text-amber-100 text-xs sm:text-sm mt-1 max-w-2xl leading-relaxed">
              {getUIText('appSubtitle', language)}
            </p>
          </div>
        </div>

        {/* Quick Country Presets Carousel */}
        <div className="mt-4 pt-3 border-t border-white/20">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-amber-100 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>{isMy ? 'နိုင်ငံအလိုက် နမူနာများ (နှိပ်၍ စမ်းကြည့်ပါ):' : 'Sample Country Baskets:'}</span>
            </span>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
            {SAMPLE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleApplyPreset(preset)}
                className="shrink-0 text-left bg-white/10 hover:bg-white/20 active:bg-white/30 backdrop-blur-md rounded-xl p-2.5 border border-white/25 transition-all text-white cursor-pointer group min-w-[190px] max-w-[230px]"
              >
                <div className="flex items-center gap-1.5 mb-1">
                  <span className="text-base">{preset.countryFlag || preset.imageEmoji}</span>
                  <span className="text-xs font-bold truncate group-hover:text-amber-200">
                    {isMy ? preset.titleMy : preset.titleEn}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {preset.ingredients.slice(0, 3).map((item, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] bg-black/20 px-1.5 py-0.5 rounded-md text-amber-100 font-medium truncate"
                    >
                      {item}
                    </span>
                  ))}
                  {preset.ingredients.length > 3 && (
                    <span className="text-[10px] text-amber-200 font-bold self-center">
                      +{preset.ingredients.length - 3}
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 sm:space-y-6">
        {/* Input Bar */}
        <div>
          <label className="block text-xs sm:text-sm font-bold text-stone-800 mb-2">
            {isMy
              ? '၁။ ပါဝင်ပစ္စည်းများ ရိုက်ထည့်ပါ (အသား၊ ဟင်းသီးဟင်းရွက်၊ သစ်သီး သို့မဟုတ် ဓာတ်ပုံရိုက်ပို့ပါ)'
              : '1. Add ingredients (type or upload kitchen photo)'}
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={getUIText('inputPlaceholder', language)}
                className="w-full text-xs sm:text-sm px-4 py-3 rounded-2xl border-2 border-stone-200 focus:border-amber-500 focus:ring-3 focus:ring-amber-500/20 bg-stone-50/50 transition-all placeholder:text-stone-400 min-h-[46px]"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleAddIngredient()}
                disabled={!inputValue.trim()}
                className="px-4 py-2.5 sm:px-5 sm:py-3 rounded-2xl bg-amber-600 hover:bg-amber-700 disabled:opacity-40 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer min-h-[46px] shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>{getUIText('addBtn', language)}</span>
              </button>

              {/* Camera snap */}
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
                className="px-3 py-2.5 rounded-2xl bg-stone-100 hover:bg-amber-100 text-stone-700 hover:text-amber-800 border border-stone-200 transition-colors flex items-center justify-center gap-1 cursor-pointer min-h-[46px] shrink-0"
                title={getUIText('takePhoto', language)}
              >
                <Camera className="w-4 h-4 text-amber-600" />
                <span className="hidden md:inline text-xs font-semibold">{getUIText('takePhoto', language)}</span>
              </button>

              {/* Upload file */}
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
                className="px-3 py-2.5 rounded-2xl bg-stone-100 hover:bg-amber-100 text-stone-700 hover:text-amber-800 border border-stone-200 transition-colors flex items-center justify-center gap-1 cursor-pointer min-h-[46px] shrink-0"
                title={getUIText('uploadPhoto', language)}
              >
                <Upload className="w-4 h-4 text-amber-600" />
                <span className="hidden md:inline text-xs font-semibold">{getUIText('uploadPhoto', language)}</span>
              </button>
            </div>
          </div>

          {/* Photo Preview & Analysis pill */}
          {selectedImage && (
            <div className="mt-3 p-3 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-3 animate-in fade-in">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={selectedImage}
                  alt="Kitchen Snapshot"
                  className="w-12 h-12 rounded-xl object-cover border border-amber-300 shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-amber-900 truncate">
                    {isMy ? 'မီးဖိုချောင် ဓာတ်ပုံ ထည့်သွင်းထားပါသည်' : 'Kitchen Photo Attached'}
                  </p>
                  {isAnalyzingPhoto ? (
                    <div className="flex items-center gap-1.5 text-xs text-amber-700 mt-0.5">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>{isMy ? 'ပစ္စည်းများကို စကင်န်ဖတ်ရှုနေပါသည်...' : 'Scanning visible food items...'}</span>
                    </div>
                  ) : (
                    <p className="text-[11px] text-stone-600">
                      {detectedPhotoItems.length > 0
                        ? (isMy
                            ? `ပစ္စည်း ${detectedPhotoItems.length} မျိုး အလိုအလျောက် တွေ့ရှိထားသည်`
                            : `Identified ${detectedPhotoItems.length} items`)
                        : (isMy ? 'ဟင်းချက်နည်းဖန်တီးရာတွင် ဓာတ်ပုံပါပစ္စည်းများကို ထည့်သွင်းအသုံးပြုပါမည်' : 'Image ready for vision analysis')}
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={handleClearImage}
                className="p-1.5 rounded-xl bg-white hover:bg-rose-50 text-stone-500 hover:text-rose-600 border border-stone-200 transition-colors cursor-pointer shrink-0"
                title="Remove photo"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {photoError && (
            <p className="mt-1.5 text-xs text-rose-600 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>{photoError}</span>
            </p>
          )}
        </div>

        {/* Selected Ingredients Badges */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-stone-700">
              {isMy ? 'လက်ရှိ ထည့်သွင်းထားသော ပစ္စည်းများ:' : 'Current Selected Ingredients:'}
            </span>
            {ingredients.length > 0 && (
              <button
                type="button"
                onClick={() => setIngredients([])}
                className="text-[11px] text-rose-600 hover:text-rose-700 hover:underline cursor-pointer font-semibold"
              >
                {isMy ? 'အားလုံးရှင်းမည်' : 'Clear all'}
              </button>
            )}
          </div>

          {ingredients.length === 0 ? (
            <div className="p-4 rounded-2xl border-2 border-dashed border-stone-200 bg-stone-50 text-center">
              <p className="text-xs text-stone-500">
                {isMy
                  ? 'ပစ္စည်းများ မထည့်ရသေးပါ။ အထက်တွင် စာရိုက်ပါ သို့မဟုတ် အောက်ပါ အမြန်ရွေးချယ်စရာများကို နှိပ်ပါ။'
                  : 'No ingredients added yet. Type above or click suggestions below.'}
              </p>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {ingredients.map((item, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300 shadow-xs animate-in fade-in"
                >
                  <span>{item}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveIngredient(idx)}
                    className="p-0.5 rounded-full hover:bg-amber-200 text-amber-800 transition-colors cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Real-time Incompatible Food Clash Warning Banner */}
        {liveFoodConflicts.length > 0 && (
          <div className="p-3.5 sm:p-4 rounded-2xl bg-rose-50 border-2 border-rose-300 text-rose-950 space-y-2 animate-in fade-in slide-in-from-top-2 duration-200 shadow-xs">
            <div className="flex items-center gap-2 text-rose-800 font-extrabold text-xs sm:text-sm">
              <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0" />
              <span>{getUIText('foodConflictAlertTitle', language)}</span>
            </div>
            {liveFoodConflicts.map((alert, idx) => (
              <div key={idx} className="bg-white/90 p-3 rounded-xl border border-rose-200 text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-rose-900">{alert.title}</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-rose-100 text-rose-800">
                    {alert.severity} Hazard
                  </span>
                </div>
                <p className="text-stone-700 text-[11px] leading-relaxed">
                  {alert.description}
                </p>
                <div className="pt-1 flex flex-wrap items-center gap-1">
                  <span className="text-[10px] text-stone-500 font-semibold">{isMy ? 'မတည့်သောပစ္စည်းများ:' : 'Involved:'}</span>
                  {alert.ingredientsInvolved.map((ing, iIdx) => (
                    <span key={iIdx} className="text-[10px] bg-rose-100 text-rose-900 font-bold px-1.5 py-0.5 rounded-md">
                      ⚠️ {ing}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Quick Add Suggestions (Popular Items Chips) */}
        <div>
          <span className="block text-xs font-bold text-stone-600 mb-1.5">
            {getUIText('popularSuggestions', language)}
          </span>
          <div className="flex flex-wrap gap-1.5">
            {POPULAR_INGREDIENTS.map((item, idx) => {
              const isSelected = ingredients.includes(item.nameMy);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleAddIngredient(item.nameMy)}
                  disabled={isSelected}
                  className={`text-xs px-2.5 py-1 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-amber-600 text-white border-amber-700 opacity-60 cursor-default'
                      : 'bg-white hover:bg-amber-50 text-stone-700 border-stone-200 hover:border-amber-300'
                  }`}
                >
                  <span>+ {isMy ? item.nameMy : item.nameEn}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Options & Filters Bar */}
        <div className="pt-2 border-t border-stone-200 space-y-3.5 sm:space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {/* Country Origin / Cuisine Selection */}
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1 flex items-center gap-1">
                <Globe2 className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>{getUIText('countryLabel', language)}</span>
              </label>
              <select
                value={countryOrigin}
                onChange={(e) => setCountryOrigin(e.target.value)}
                className="w-full text-xs sm:text-sm px-3 py-2 rounded-xl border border-stone-300 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 min-h-[40px] font-medium"
              >
                {COUNTRY_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.flag} {opt.label[language] || opt.label['my']}
                  </option>
                ))}
              </select>
            </div>

            {/* Cooking Time Preference */}
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>{getUIText('cookingTime', language)}</span>
              </label>
              <select
                value={cookingTimeMax}
                onChange={(e) => setCookingTimeMax(e.target.value)}
                className="w-full text-xs sm:text-sm px-3 py-2 rounded-xl border border-stone-300 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 min-h-[40px]"
              >
                {timeOptions.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {isMy ? opt.labelMy : opt.labelEn}
                  </option>
                ))}
              </select>
            </div>

            {/* Servings */}
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1 flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>{getUIText('servings', language)}</span>
              </label>
              <div className="flex rounded-xl border border-stone-300 overflow-hidden bg-white min-h-[40px]">
                {[1, 2, 4, 6].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setServings(num)}
                    className={`flex-1 py-1.5 text-xs font-bold transition-colors cursor-pointer flex items-center justify-center ${
                      servings === num
                        ? 'bg-amber-600 text-white'
                        : 'text-stone-700 hover:bg-stone-100'
                    }`}
                  >
                    {num} {isMy ? 'ဦး' : ''}
                  </button>
                ))}
              </div>
            </div>

            {/* AI Engine & Model Selector */}
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1 flex items-center gap-1">
                <Cpu className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>{isMy ? 'AI စားဖိုမှူး မော်ဒယ်' : 'AI Model Engine'}</span>
              </label>
              <select
                value={selectedModel}
                onChange={(e) => onSelectModel(e.target.value)}
                className="w-full text-xs sm:text-sm px-3 py-2 rounded-xl border border-stone-300 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 min-h-[40px]"
              >
                <option value="gemini-flash-latest">Google Gemini Flash (Recommended ⚡)</option>
                <option value="gemini-3.1-flash-lite">Google Gemini 3.1 Flash Lite (High Speed 🚀)</option>
                <option value="gemini-3.8-flash">Google Gemini 3.8 Flash (Deep Recipe Polish 🍲)</option>
                <option value="gemini-4-argon">Google Gemini 4 Argon (Master Culinary Reasoning 🧠)</option>
              </select>
            </div>
          </div>

          {/* Collapsible Pantry Staples Drawer */}
          <div className="bg-amber-50/60 rounded-2xl border border-amber-200/80 p-3 sm:p-4">
            <button
              type="button"
              onClick={() => setShowPantryAccordion(!showPantryAccordion)}
              className="w-full flex items-center justify-between text-left cursor-pointer min-h-[36px]"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs sm:text-sm font-bold text-amber-900">
                  {getUIText('pantryStaplesTitle', language)}
                </span>
                <span className="text-[11px] bg-amber-200 text-amber-900 px-2 py-0.5 rounded-full font-bold">
                  {pantryStaples.length} {isMy ? 'မျိုး' : 'selected'}
                </span>
              </div>
              <div className="text-amber-800 flex items-center gap-1 text-xs shrink-0 font-semibold">
                <span>{showPantryAccordion ? (isMy ? 'ခေါက်မည်' : 'Hide') : (isMy ? 'ပြင်ဆင်မည်' : 'Configure')}</span>
                {showPantryAccordion ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </div>
            </button>

            {showPantryAccordion && (
              <div className="mt-3 pt-3 border-t border-amber-200/60 animate-in fade-in duration-150">
                <p className="text-xs text-stone-600 mb-2 leading-relaxed">
                  {isMy
                    ? 'အိမ်တိုင်းတွင် အလွယ်တကူရှိတတ်သော အခြေခံပစ္စည်းများဖြစ်ပြီး ဟင်းချက်ရာတွင် AI က ထည့်သွင်းအသုံးပြုပေးပါမည်။'
                    : 'Common kitchen staples AI can assume you have readily available at home.'}
                </p>
                <div className="flex flex-wrap gap-1.5 sm:gap-2">
                  {DEFAULT_PANTRY_STAPLES.map((staple) => {
                    const isChecked = pantryStaples.includes(staple.nameMy);
                    return (
                      <button
                        key={staple.id}
                        type="button"
                        onClick={() => handleTogglePantryStaple(staple.nameMy)}
                        className={`text-xs px-2.5 py-1.5 rounded-xl border flex items-center gap-1.5 transition-colors cursor-pointer min-h-[34px] ${
                          isChecked
                            ? 'bg-amber-600 text-white border-amber-700 shadow-xs'
                            : 'bg-white text-stone-600 border-stone-200 hover:border-amber-300'
                        }`}
                      >
                        <span className={`w-3.5 h-3.5 rounded-sm flex items-center justify-center text-[10px] ${isChecked ? 'bg-white text-amber-700' : 'border border-stone-400'}`}>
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
        </div>

        {/* Low-Calorie Diet Mode Quick Switch */}
        <div className="pt-1">
          <button
            type="button"
            onClick={() => setIsLowCalorieOnly(!isLowCalorieOnly)}
            className={`w-full p-2.5 sm:p-3 rounded-2xl border flex items-center justify-between gap-2.5 transition-all cursor-pointer ${
              isLowCalorieOnly
                ? 'bg-emerald-50 border-emerald-400 text-emerald-950 shadow-xs'
                : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100 hover:border-emerald-300'
            }`}
          >
            <div className="flex items-center gap-2.5 text-left">
              <span className="text-xl shrink-0">🥗</span>
              <div>
                <span className="text-xs sm:text-sm font-extrabold flex items-center gap-1.5">
                  <span>{isMy ? 'ကယ်လိုရီနည်း ဟင်းလျာများသာ ရှာဖွေမည်' : 'Low-Calorie Diet Mode'}</span>
                  <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${
                    isLowCalorieOnly ? 'bg-emerald-600 text-white' : 'bg-stone-200 text-stone-700'
                  }`}>
                    &lt; 350 kcal
                  </span>
                </span>
                <span className="text-[11px] text-stone-500 block leading-tight mt-0.5">
                  {isMy ? 'ဆီနည်း၊ အဆီမပါဘဲ ပရိုတင်းနှင့် အသီးအရွက်များဖြင့် ကျန်းမာစွာ ချက်ပြုတ်မည်' : 'Filters strictly for healthy, low-fat, low-calorie dishes'}
                </span>
              </div>
            </div>

            <div className={`w-5 h-5 rounded-md flex items-center justify-center text-xs font-bold shrink-0 transition-colors ${
              isLowCalorieOnly ? 'bg-emerald-600 text-white' : 'border border-stone-300 text-transparent'
            }`}>
              ✓
            </div>
          </button>
        </div>

        {/* Submit Action Button */}
        <div className="pt-1">
          <button
            type="submit"
            disabled={isLoading || (ingredients.length === 0 && !selectedImage)}
            className="w-full py-3.5 px-4 sm:px-6 rounded-2xl bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 hover:from-amber-700 hover:via-orange-700 hover:to-amber-800 active:scale-98 disabled:opacity-50 text-white font-bold text-sm sm:text-base shadow-lg shadow-orange-600/25 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:cursor-not-allowed min-h-[48px]"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin shrink-0" />
                <span className="truncate">{loadingMessage || getUIText('loadingGenerating', language)}</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5 text-amber-200 shrink-0" />
                <span className="truncate">
                  {getUIText('generateButton', language)}
                </span>
              </>
            )}
          </button>
          {ingredients.length === 0 && !selectedImage && (
            <p className="text-center text-xs text-stone-500 mt-2">
              {isMy
                ? 'စတင်ရန် အထက်တွင် ပစ္စည်းတစ်ခုခု စာရိုက်ပါ သို့မဟုတ် ဓာတ်ပုံရိုက်ပို့ပါ'
                : 'Please add at least one ingredient or attach a photo to continue'}
            </p>
          )}
        </div>
      </form>
    </div>
  );
};
