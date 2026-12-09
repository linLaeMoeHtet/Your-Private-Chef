import React, { useState, useRef, useMemo, useEffect } from 'react';
import {
  Camera,
  Upload,
  Plus,
  X,
  ChevronDown,
  ChevronUp,
  Loader2,
  AlertCircle,
  Clock,
  Users,
  Cpu,
  Globe2,
  ShieldAlert,
  Sparkles,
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
  triggerPhotoUploadCount?: number;
}

export const IngredientInputSection: React.FC<IngredientInputSectionProps> = ({
  language,
  onGenerate,
  isLoading,
  loadingMessage,
  selectedModel,
  onSelectModel,
  triggerPhotoUploadCount = 0,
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

  useEffect(() => {
    if (triggerPhotoUploadCount > 0) {
      fileInputRef.current?.click();
    }
  }, [triggerPhotoUploadCount]);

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
    setIngredients(isMy ? preset.ingredients : preset.ingredientsEn || preset.ingredients);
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

  const timeOptions = [
    { id: 'မည်သည့်အချိန်မဆို', labelMy: 'မည်သည့်အချိန်မဆို', labelEn: 'Any Time' },
    { id: '၁၅ မိနစ်အောက်', labelMy: '၁၅ မိနစ်အောက် (အမြန်)', labelEn: 'Under 15 mins' },
    { id: '၃၀ မိနစ်အောက်', labelMy: '၃၀ မိနစ်အောက်', labelEn: 'Under 30 mins' },
    { id: '၄၅ မိနစ်အောက်', labelMy: '၄၅ မိနစ်အောက်', labelEn: 'Under 45 mins' },
  ];

  return (
    <div className="ivory-card rounded-xl overflow-hidden mb-8 transition-all">
      {/* Editorial Header Strip */}
      <div className="px-5 py-5 sm:px-8 sm:py-6 border-b border-[#2C2621]/10 bg-[#FFFFF0]/60">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="ivory-label block mb-1.5">[01] Ingredients</span>
            <h2 className="text-xl sm:text-2xl font-bold text-[#2C2621]">
              {getUIText('ingredientsTitle', language)}
            </h2>
          </div>
          <p className="text-xs text-[#2C2621]/65 max-w-sm">
            {isMy
              ? 'မီးဖိုချောင်ရှိ ပါဝင်ပစ္စည်းများ ရိုက်ထည့်ပါ သို့မဟုတ် ဓာတ်ပုံရိုက်ပို့ပါ'
              : 'Enter ingredients on hand or attach a snapshot of your pantry.'}
          </p>
        </div>

        {/* Sample Country Presets Strip */}
        <div className="mt-5 pt-4 border-t border-[#2C2621]/10">
          <div className="flex items-center justify-between mb-2.5">
            <span className="ivory-label">
              {isMy ? 'နမူနာ ဟင်းအမယ်စုများ' : 'Curated Pantry Baskets'}
            </span>
          </div>
          <div className="flex gap-2.5 overflow-x-auto pb-1 scrollbar-none">
            {SAMPLE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleApplyPreset(preset)}
                className="shrink-0 text-left bg-[#FFFFF0] hover:bg-[#C19A6B]/12 rounded-lg p-3 border border-[#2C2621]/12 hover:border-[#C19A6B] transition-all cursor-pointer group min-w-[195px] max-w-[235px]"
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm">{preset.countryFlag || preset.imageEmoji}</span>
                  <span className="text-xs font-semibold text-[#2C2621] truncate">
                    {isMy ? preset.titleMy : preset.titleEn}
                  </span>
                </div>
                <p className="text-[11px] text-[#2C2621]/60 truncate">
                  {(isMy ? preset.ingredients : preset.ingredientsEn || preset.ingredients).slice(0, 3).join(' · ')}
                  {preset.ingredients.length > 3 ? ` +${preset.ingredients.length - 3}` : ''}
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-5 sm:p-8 space-y-6">
        {/* Input Bar */}
        <div>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={getUIText('inputPlaceholder', language)}
                className="w-full text-xs sm:text-sm px-4 py-3 rounded-lg border border-[#2C2621]/20 focus:border-[#2C2621] focus:outline-none focus:ring-2 focus:ring-[#C19A6B]/30 bg-white/75 text-[#2C2621] placeholder:text-[#2C2621]/40 transition-all min-h-[46px]"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleAddIngredient()}
                disabled={!inputValue.trim()}
                className="px-4 py-2.5 sm:px-5 rounded-lg bg-[#2C2621] hover:bg-[#3f3730] disabled:opacity-35 text-[#FFFFF0] font-semibold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer min-h-[46px] shrink-0"
              >
                <Plus className="w-4 h-4 text-[#C19A6B]" />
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
                className="px-3.5 py-2.5 rounded-lg bg-[#FFFFF0] hover:bg-[#C19A6B]/15 text-[#2C2621] border border-[#2C2621]/20 transition-colors flex items-center justify-center gap-1.5 cursor-pointer min-h-[46px] shrink-0"
                title={getUIText('takePhoto', language)}
              >
                <Camera className="w-4 h-4 text-[#C19A6B]" />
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
                className="px-3.5 py-2.5 rounded-lg bg-[#FFFFF0] hover:bg-[#C19A6B]/15 text-[#2C2621] border border-[#2C2621]/20 transition-colors flex items-center justify-center gap-1.5 cursor-pointer min-h-[46px] shrink-0"
                title={getUIText('uploadPhoto', language)}
              >
                <Upload className="w-4 h-4 text-[#C19A6B]" />
                <span className="hidden md:inline text-xs font-semibold">{getUIText('uploadPhoto', language)}</span>
              </button>
            </div>
          </div>

          {/* Photo Preview */}
          {selectedImage && (
            <div className="mt-3 p-3 rounded-lg bg-[#FFFFF0] border border-[#C19A6B]/50 flex items-center justify-between gap-3 animate-in fade-in">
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
                className="p-1.5 rounded-md bg-white hover:bg-rose-50 text-[#2C2621]/60 hover:text-rose-700 border border-[#2C2621]/15 transition-colors cursor-pointer shrink-0"
                title="Remove photo"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {photoError && (
            <p className="mt-1.5 text-xs text-rose-700 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>{photoError}</span>
            </p>
          )}
        </div>

        {/* Selected Ingredients */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="ivory-label">
              {isMy ? 'ရွေးချယ်ထားသော ပစ္စည်းများ' : 'Selected Pantry Items'}
            </span>
            {ingredients.length > 0 && (
              <button
                type="button"
                onClick={() => setIngredients([])}
                className="text-[11px] text-[#2C2621]/60 hover:text-rose-700 underline cursor-pointer font-medium"
              >
                {isMy ? 'အားလုံးရှင်းမည်' : 'Clear all'}
              </button>
            )}
          </div>

          {ingredients.length === 0 ? (
            <div className="p-4 rounded-lg border border-dashed border-[#2C2621]/20 bg-[#FFFFF0]/50 text-center">
              <p className="text-xs text-[#2C2621]/55">
                {isMy
                  ? 'ပစ္စည်းများ မထည့်ရသေးပါ။ အထက်တွင် စာရိုက်ပါ သို့မဟုတ် အောက်ပါ အမြန်ရွေးချယ်စရာများကို နှိပ်ပါ။'
                  : 'No ingredients added yet. Type above or select from pantry staples below.'}
              </p>
            </div>
          ) : (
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
          )}
        </div>

        {/* Real-time Incompatible Food Clash Warning Banner */}
        {liveFoodConflicts.length > 0 && (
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
                <p className="text-[#2C2621]/80 text-[11px] leading-relaxed">
                  {alert.description}
                </p>
                <div className="pt-1 text-[10px] text-rose-800 font-semibold">
                  {isMy ? 'မတည့်သောပစ္စည်းများ:' : 'Clashing:'} {alert.ingredientsInvolved.join(' · ')}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Quick Add Suggestions */}
        <div>
          <span className="ivory-label block mb-2">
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
                  className={`text-xs px-2.5 py-1.5 rounded-md border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#C19A6B]/25 text-[#2C2621] border-[#C19A6B] opacity-60 cursor-default'
                      : 'bg-white/75 hover:bg-[#C19A6B]/15 text-[#2C2621]/85 border-[#2C2621]/15 hover:border-[#C19A6B]'
                  }`}
                >
                  <span>+ {isMy ? item.nameMy : item.nameEn}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Options & Filters Bar */}
        <div className="pt-5 border-t border-[#2C2621]/10 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {/* Country Origin */}
            <div>
              <label className="text-xs font-semibold text-[#2C2621]/80 mb-1.5 flex items-center gap-1.5">
                <Globe2 className="w-3.5 h-3.5 text-[#C19A6B] shrink-0" />
                <span>{getUIText('countryLabel', language)}</span>
              </label>
              <select
                value={countryOrigin}
                onChange={(e) => setCountryOrigin(e.target.value)}
                className="w-full text-xs sm:text-sm px-3 py-2 rounded-lg border border-[#2C2621]/20 bg-white/80 text-[#2C2621] focus:outline-none focus:border-[#2C2621] min-h-[40px]"
              >
                {COUNTRY_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.flag} {opt.label[language] || opt.label['my']}
                  </option>
                ))}
              </select>
            </div>

            {/* Cooking Time */}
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

            {/* Servings */}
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
                    {num}{isMy ? ' ဦး' : ''}
                  </button>
                ))}
              </div>
            </div>

            {/* AI Engine */}
            <div>
              <label className="text-xs font-semibold text-[#2C2621]/80 mb-1.5 flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-[#C19A6B] shrink-0" />
                <span>{isMy ? 'AI စားဖိုမှူး မော်ဒယ်' : 'AI Model Engine'}</span>
              </label>
              <select
                value={selectedModel}
                onChange={(e) => onSelectModel(e.target.value)}
                className="w-full text-xs sm:text-sm px-3 py-2 rounded-lg border border-[#2C2621]/20 bg-white/80 text-[#2C2621] focus:outline-none focus:border-[#2C2621] min-h-[40px]"
              >
                <option value="gemini-3.1-flash-lite">Gemini 3.1 Flash Lite (Fast & Reliable)</option>
                <option value="gemini-flash-latest">Gemini Flash (Balanced)</option>
                <option value="gemini-3.8-flash">Gemini 3.8 Flash (Deep Polish)</option>
              </select>
            </div>
          </div>

          {/* Collapsible Pantry Staples Drawer */}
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
                <span className="text-xs font-mono text-[#2C2621]/60">
                  · {pantryStaples.length} {isMy ? 'မျိုး' : 'selected'}
                </span>
              </div>
              <div className="text-[#2C2621]/70 flex items-center gap-1 text-xs shrink-0 font-semibold">
                <span>{showPantryAccordion ? (isMy ? 'ခေါက်မည်' : 'Hide') : (isMy ? 'ပြင်ဆင်မည်' : 'Configure')}</span>
                {showPantryAccordion ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </div>
            </button>

            {showPantryAccordion && (
              <div className="mt-3 pt-3 border-t border-[#2C2621]/10 animate-in fade-in duration-150">
                <p className="text-xs text-[#2C2621]/65 mb-2.5 leading-relaxed">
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
                        className={`text-xs px-2.5 py-1.5 rounded-md border flex items-center gap-1.5 transition-colors cursor-pointer min-h-[34px] ${
                          isChecked
                            ? 'bg-[#2C2621] text-[#FFFFF0] border-[#2C2621]'
                            : 'bg-white text-[#2C2621]/75 border-[#2C2621]/15 hover:border-[#C19A6B]'
                        }`}
                      >
                        <span className={`w-3.5 h-3.5 rounded-xs flex items-center justify-center text-[10px] ${isChecked ? 'bg-[#C19A6B] text-[#2C2621]' : 'border border-[#2C2621]/30'}`}>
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
        <div>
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
                  {isMy ? 'ကယ်လိုရီနည်း ဟင်းလျာများသာ ရှာဖွေမည်' : 'Low-Calorie Diet Mode'}
                </span>
                <span className="font-mono text-[11px] text-[#3F624D] font-semibold">
                  &lt; 350 kcal
                </span>
              </div>
              <span className="text-[11px] text-[#2C2621]/60 mt-0.5">
                {isMy ? 'ဆီနည်း၊ အဆီမပါဘဲ ပရိုတင်းနှင့် အသီးအရွက်များဖြင့် ကျန်းမာစွာ ချက်ပြုတ်မည်' : 'Filters strictly for healthy, low-fat, low-calorie dishes'}
              </span>
            </div>

            <div className={`w-5 h-5 rounded flex items-center justify-center text-xs font-bold shrink-0 transition-colors ${
              isLowCalorieOnly ? 'bg-[#3F624D] text-[#FFFFF0]' : 'border border-[#2C2621]/30 text-transparent'
            }`}>
              ✓
            </div>
          </button>
        </div>

        {/* Submit Action Button */}
        <div>
          <button
            type="submit"
            disabled={isLoading || (ingredients.length === 0 && !selectedImage)}
            className="w-full py-3.5 px-6 rounded-lg bg-[#2C2621] hover:bg-[#3f3730] active:scale-[0.99] disabled:opacity-45 text-[#FFFFF0] font-semibold tracking-wide text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer disabled:cursor-not-allowed min-h-[48px]"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-[#C19A6B] shrink-0" />
                <span className="truncate">{loadingMessage || getUIText('loadingGenerating', language)}</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-[#C19A6B] shrink-0" />
                <span className="uppercase tracking-wider">
                  {isMy ? getUIText('generateButton', language) : 'GENERATE RECIPE'}
                </span>
              </>
            )}
          </button>
          {ingredients.length === 0 && !selectedImage && (
            <p className="text-center text-xs text-[#2C2621]/50 mt-2.5">
              {isMy
                ? 'စတင်ရန် အထက်တွင် ပစ္စည်းတစ်ခုခု စာရိုက်ပါ သို့မဟုတ် ဓာတ်ပုံရိုက်ပို့ပါ'
                : 'Add at least one ingredient or attach a photo to begin'}
            </p>
          )}
        </div>
      </form>
    </div>
  );
};
