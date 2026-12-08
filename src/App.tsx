/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Utensils,
  BookOpen,
  AlertCircle,
  Camera,
  Bookmark,
  Languages,
  ArrowRight,
  Salad,
} from 'lucide-react';
import { Header } from './components/Header';
import { ChefLogo } from './components/ChefLogo';
import { IngredientInputSection } from './components/IngredientInputSection';
import { RecipeCard } from './components/RecipeCard';
import { RecipeDetailModal } from './components/RecipeDetailModal';
import { CookingModeModal } from './components/CookingModeModal';
import { BookmarksView } from './components/BookmarksView';
import { RecipeTemplatesSection } from './components/RecipeTemplatesSection';
import { LowCalorieSection } from './components/LowCalorieSection';
import { Recipe, GenerationResult, SupportedLanguage } from './types';
import { generateLocalFallbackRecipes } from './utils/recipeFallback';
import { SUPPORTED_LANGUAGES, getUIText } from './utils/translations';
import { isRecipeLowCalorie } from './utils/calorieCalculator';

export default function App() {
  const [language, setLanguage] = useState<SupportedLanguage>('my');
  const isMy = language === 'my';

  // Recipe generation state
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Active generated results
  const [generationResult, setGenerationResult] = useState<GenerationResult | null>(null);
  const [activeFilterCategory] = useState<string>('all');
  const [onlyLowCalorieFilter, setOnlyLowCalorieFilter] = useState(false);
  const [selectedModel, setSelectedModel] = useState<string>('gemini-3.1-flash-lite');
  const [triggerPhotoUploadCount, setTriggerPhotoUploadCount] = useState(0);

  // Modals & Active recipe
  const [selectedRecipeForDetail, setSelectedRecipeForDetail] = useState<Recipe | null>(null);
  const [selectedRecipeForCooking, setSelectedRecipeForCooking] = useState<Recipe | null>(null);
  const [showBookmarksModal, setShowBookmarksModal] = useState(false);

  // Navigation tab: 'generator' | 'low-calorie' | 'templates'
  const [activeTab, setActiveTab] = useState<'generator' | 'low-calorie' | 'templates'>('generator');

  // Bookmarks (saved in localStorage)
  const [bookmarkedRecipes, setBookmarkedRecipes] = useState<Recipe[]>(() => {
    try {
      const saved = localStorage.getItem('kitchen_chef_bookmarks');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('kitchen_chef_bookmarks', JSON.stringify(bookmarkedRecipes));
    } catch (e) {
      console.warn('Failed to save bookmarks:', e);
    }
  }, [bookmarkedRecipes]);

  const toggleBookmark = (recipe: Recipe) => {
    setBookmarkedRecipes((prev) => {
      const exists = prev.some((r) => r.id === recipe.id || r.titleMy === recipe.titleMy);
      if (exists) {
        return prev.filter((r) => r.id !== recipe.id && r.titleMy !== recipe.titleMy);
      } else {
        return [{ ...recipe, isBookmarked: true }, ...prev];
      }
    });
  };

  const isRecipeBookmarked = (recipe: Recipe) => {
    return bookmarkedRecipes.some((r) => r.id === recipe.id || r.titleMy === recipe.titleMy);
  };

  const handleLoadTemplateIntoGenerator = (ingredients: string[], cuisine: string) => {
    setActiveTab('generator');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    handleGenerate({
      ingredients,
      pantryStaples: ['ဆီ', 'ဆား', 'ဟင်းခတ်မှုန့်', 'ကြက်သွန်နီ', 'ကြက်သွန်ဖြူ', 'ငံပြာရည်'],
      cuisineType: cuisine || 'အားလုံး',
      countryOrigin: 'all',
      cookingTimeMax: 'မည်သည့်အချိန်မဆို',
      servings: 2,
      dietary: '',
      model: selectedModel,
    });
  };

  const handleCycleLanguage = () => {
    const currentIndex = SUPPORTED_LANGUAGES.findIndex((l) => l.code === language);
    const nextIndex = (currentIndex + 1) % SUPPORTED_LANGUAGES.length;
    setLanguage(SUPPORTED_LANGUAGES[nextIndex].code);
  };

  const handleResetSearch = () => {
    setGenerationResult(null);
    setErrorMessage(null);
    setActiveTab('generator');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Generate recipe via Express backend calling Gemini
  const handleGenerate = async (payload: {
    ingredients: string[];
    pantryStaples: string[];
    imageBase64?: string;
    cuisineType: string;
    countryOrigin?: string;
    cookingTimeMax: string;
    servings: number;
    dietary: string;
    model?: string;
  }) => {
    setIsLoading(true);
    setErrorMessage(null);
    setLoadingMessage(getUIText('loadingGenerating', language));

    const statusInterval = setInterval(() => {
      setLoadingMessage((prev) => {
        if (prev.includes('စစ်ဆေး')) {
          return isMy
            ? 'အရသာအရှိဆုံး ဟင်းချက်နည်းများကို ပြင်ဆင်နေပါသည်...'
            : 'Formulating step-by-step recipes...';
        }
        if (prev.includes('ပြင်ဆင်')) {
          return isMy
            ? 'စားဖိုမှူး၏ အထူးအကြံပြုချက်နှင့် ချက်ပြုတ်ချိန်များ တွက်ချက်နေပါသည်...'
            : 'Adding chef secrets and timers...';
        }
        return isMy
          ? 'ဟင်းချက်နည်း အဆင့်ဆင့် ဖန်တီးနေပါသည်...'
          : 'Finalizing recipe details...';
      });
    }, 2800);

    try {
      const response = await fetch('/api/recipe/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...payload,
          language,
        }),
      });

      clearInterval(statusInterval);

      let data: any = null;

      if (!response.ok) {
        data = generateLocalFallbackRecipes({
          ingredients: payload.ingredients.length > 0 ? payload.ingredients : ['ကြက်သား', 'အာလူး'],
          pantryStaples: payload.pantryStaples,
          cuisineType: payload.cuisineType,
          countryOrigin: payload.countryOrigin || 'all',
          servings: payload.servings,
          language,
        });
      } else {
        data = await response.json();
      }

      if (!data.recipes || data.recipes.length === 0) {
        data = generateLocalFallbackRecipes({
          ingredients: payload.ingredients.length > 0 ? payload.ingredients : ['ကြက်သား', 'အာလူး'],
          pantryStaples: payload.pantryStaples,
          cuisineType: payload.cuisineType,
          countryOrigin: payload.countryOrigin || 'all',
          servings: payload.servings,
          language,
        });
      }

      setGenerationResult(data);

      setTimeout(() => {
        const resultsEl = document.getElementById('recipes-result-anchor');
        if (resultsEl) {
          resultsEl.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    } catch (err: any) {
      clearInterval(statusInterval);
      console.warn('Recipe generation error, engaging smart recipe engine:', err);
      const fallbackData = generateLocalFallbackRecipes({
        ingredients: payload.ingredients.length > 0 ? payload.ingredients : ['ကြက်သား', 'အာလူး'],
        pantryStaples: payload.pantryStaples,
        cuisineType: payload.cuisineType,
        countryOrigin: payload.countryOrigin || 'all',
        servings: payload.servings,
        language,
      });
      setGenerationResult(fallbackData);
      setTimeout(() => {
        const resultsEl = document.getElementById('recipes-result-anchor');
        if (resultsEl) {
          resultsEl.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  };

  const filteredRecipes = generationResult?.recipes.filter((r) => {
    if (onlyLowCalorieFilter && !isRecipeLowCalorie(r)) return false;
    if (activeFilterCategory === 'all') return true;
    return r.category.includes(activeFilterCategory);
  });

  const getModelLabel = (model: string) => {
    if (model.includes('gemini-flash-latest')) return 'Google Gemini Flash';
    if (model.includes('gemini-3.1-flash-lite')) return 'Google Gemini 3.1 Flash Lite';
    if (model.includes('gemini-3.8-flash')) return 'Google Gemini 3.8 Flash';
    return 'Google Gemini';
  };

  const activeLangMeta = SUPPORTED_LANGUAGES.find((l) => l.code === language) || SUPPORTED_LANGUAGES[0];

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFFF0] text-[#2C2621] selection:bg-[#C19A6B]/30 selection:text-[#2C2621] font-sans">
      {/* Top Navigation */}
      <Header
        language={language}
        onChangeLanguage={setLanguage}
        bookmarkCount={bookmarkedRecipes.length}
        onOpenBookmarks={() => setShowBookmarksModal(true)}
        onNewSearch={handleResetSearch}
        activeModelLabel={getModelLabel(selectedModel)}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-8 py-6 sm:py-10 pb-24 sm:pb-14">
        {/* Clean Editorial Navigation Tabs */}
        <div className="flex items-center justify-center mb-6 sm:mb-8">
          <div className="bg-white/60 p-1 rounded-lg border border-[#2C2621]/12 flex items-center gap-1 max-w-lg w-full">
            <button
              type="button"
              onClick={() => setActiveTab('generator')}
              className={`flex-1 py-2 px-3 rounded-md text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer min-h-[40px] ${
                activeTab === 'generator'
                  ? 'bg-[#2C2621] text-[#FFFFF0]'
                  : 'text-[#2C2621]/65 hover:text-[#2C2621] hover:bg-[#2C2621]/5'
              }`}
            >
              <Sparkles className={`w-3.5 h-3.5 shrink-0 ${activeTab === 'generator' ? 'text-[#C19A6B]' : ''}`} />
              <span className="truncate">{isMy ? 'AI စားဖိုမှူး' : 'AI Chef'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('low-calorie')}
              className={`flex-1 py-2 px-3 rounded-md text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer min-h-[40px] ${
                activeTab === 'low-calorie'
                  ? 'bg-[#3F624D] text-[#FFFFF0]'
                  : 'text-[#2C2621]/65 hover:text-[#3F624D] hover:bg-[#3F624D]/8'
              }`}
            >
              <Salad className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{isMy ? 'Calorie နည်း' : 'Healthy Picks'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('templates')}
              className={`flex-1 py-2 px-3 rounded-md text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer min-h-[40px] ${
                activeTab === 'templates'
                  ? 'bg-[#2C2621] text-[#FFFFF0]'
                  : 'text-[#2C2621]/65 hover:text-[#2C2621] hover:bg-[#2C2621]/5'
              }`}
            >
              <BookOpen className={`w-3.5 h-3.5 shrink-0 ${activeTab === 'templates' ? 'text-[#C19A6B]' : ''}`} />
              <span className="truncate">{isMy ? 'Templates (၁၀)' : 'Classics (10)'}</span>
            </button>
          </div>
        </div>

        {/* 1. Low-Calorie Section Tab View */}
        {activeTab === 'low-calorie' && (
          <div className="animate-in fade-in duration-200">
            <LowCalorieSection
              language={language}
              onSelectRecipe={(r) => setSelectedRecipeForDetail(r)}
              onStartCooking={(r) => setSelectedRecipeForCooking(r)}
              onToggleBookmark={(r) => toggleBookmark(r)}
              isBookmarked={(r) => isRecipeBookmarked(r)}
              onLoadIntoGenerator={handleLoadTemplateIntoGenerator}
              customRecipes={generationResult?.recipes.filter(isRecipeLowCalorie)}
            />
          </div>
        )}

        {/* 2. Templates Tab View */}
        {activeTab === 'templates' && (
          <div className="animate-in fade-in duration-200">
            <RecipeTemplatesSection
              language={language}
              onSelectRecipe={(r) => setSelectedRecipeForDetail(r)}
              onStartCooking={(r) => setSelectedRecipeForCooking(r)}
              onToggleBookmark={(r) => toggleBookmark(r)}
              isBookmarked={(r) => isRecipeBookmarked(r)}
              onLoadIntoGenerator={handleLoadTemplateIntoGenerator}
            />
          </div>
        )}

        {/* 3. AI Generator Tab View */}
        {activeTab === 'generator' && (
          <div className="space-y-8 animate-in fade-in duration-200">
            {/* Variation 4 Editorial Hero */}
            {!generationResult && (
              <div className="py-4 sm:py-8 text-center max-w-2xl mx-auto space-y-3">
                <span className="ivory-label block">Your Private Chef</span>
                <h1 className="text-3xl sm:text-5xl font-bold text-[#2C2621] leading-tight text-balance">
                  {isMy ? 'သင့်နေ့စဉ် ဟင်းချက်ပြုတ်မှုကို အဆင့်မြှင့်တင်လိုက်ပါ' : 'Elevate your daily cooking.'}
                </h1>
                <p className="text-sm sm:text-base text-[#2C2621]/65 leading-relaxed max-w-xl mx-auto">
                  {isMy
                    ? 'မီးဖိုချောင်ရှိ ပစ္စည်းများမှသည် စားဖိုမှူးလက်ရာ အစားအစာတစ်ပွဲဆီသို့ AI ဖြင့် ဖန်တီးပေးပါသည်။'
                    : 'From your pantry to a gourmet plate, powered by AI.'}
                </p>
              </div>
            )}

            {/* [01] Ingredients Input Card */}
            <IngredientInputSection
              language={language}
              onGenerate={handleGenerate}
              isLoading={isLoading}
              loadingMessage={loadingMessage}
              selectedModel={selectedModel}
              onSelectModel={setSelectedModel}
              triggerPhotoUploadCount={triggerPhotoUploadCount}
            />

            {/* Error Alert */}
            {errorMessage && (
              <div className="p-4 rounded-xl bg-rose-50 border border-rose-300 text-rose-900 text-xs sm:text-sm flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
                  <div>
                    <strong className="font-bold block">
                      {isMy ? 'အသိပေးချက်' : 'Notice'}
                    </strong>
                    <p className="mt-0.5 leading-relaxed">{errorMessage}</p>
                  </div>
                </div>
                <button
                  onClick={() => setErrorMessage(null)}
                  className="text-rose-800 hover:text-rose-950 text-xs font-semibold underline shrink-0 cursor-pointer min-h-[36px] flex items-center"
                >
                  {isMy ? 'ပိတ်မည်' : 'Dismiss'}
                </button>
              </div>
            )}

            {/* Generated Recipes Section */}
            {generationResult && generationResult.recipes && (
              <section id="recipes-result-anchor" className="space-y-6 pt-2 animate-in fade-in duration-300">
                {/* Kitchen Summary & Private Chef Advice */}
                <div className="ivory-card rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <ChefLogo size="lg" variant="minimal-dark" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1 ivory-label">
                        <span>Your Private Chef</span>
                        <span aria-hidden="true">·</span>
                        <span>{generationResult.recipes.length} {isMy ? 'မျိုး' : 'dishes'}</span>
                      </div>
                      <h2 className="text-lg sm:text-xl font-bold text-[#2C2621] leading-snug">
                        {isMy
                          ? 'သင့်မီးဖိုချောင်အတွက် အကောင်းဆုံး ဟင်းလျာများ'
                          : 'Recommended Dishes for Your Kitchen'}
                      </h2>
                      {generationResult.kitchenSummary && (
                        <p className="text-xs sm:text-sm text-[#2C2621]/70 mt-1 max-w-2xl leading-relaxed">
                          {generationResult.kitchenSummary}
                        </p>
                      )}
                    </div>
                  </div>

                  {generationResult.detectedIngredients && generationResult.detectedIngredients.length > 0 && (
                    <div className="bg-[#FFFFF0] p-3.5 rounded-lg border border-[#2C2621]/12 sm:max-w-xs w-full shrink-0">
                      <span className="ivory-label block mb-1.5">
                        {isMy ? 'တွေ့ရှိသော ပစ္စည်းများ' : 'Identified Ingredients'}
                      </span>
                      <p className="text-xs text-[#2C2621]/85 font-medium leading-relaxed">
                        {generationResult.detectedIngredients
                          .map((ing) => (isMy ? ing.nameMy : ing.nameEn))
                          .join(' · ')}
                      </p>
                    </div>
                  )}
                </div>

                {/* Prominent Food Incompatibility Warnings */}
                {generationResult.foodConflictWarnings && generationResult.foodConflictWarnings.length > 0 && (
                  <div className="p-5 rounded-xl bg-rose-50 border border-rose-300 text-rose-950 space-y-3">
                    <div className="flex items-center gap-2 text-rose-900 font-bold text-sm sm:text-base">
                      <AlertCircle className="w-5 h-5 text-rose-700 shrink-0" />
                      <span>{getUIText('foodConflictAlertTitle', language)}</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {generationResult.foodConflictWarnings.map((alert, idx) => (
                        <div key={idx} className="bg-white p-3.5 rounded-lg border border-rose-200 text-xs space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-rose-900">{alert.title}</span>
                            <span className="font-mono text-[10px] font-semibold uppercase text-rose-700 shrink-0">
                              {alert.severity} Hazard
                            </span>
                          </div>
                          <p className="text-[#2C2621]/75 text-xs leading-relaxed">{alert.description}</p>
                          <div className="pt-1 text-[10px] text-rose-800 font-semibold">
                            {isMy ? 'မတည့်သောပစ္စည်းများ:' : 'Clashing:'} {alert.ingredientsInvolved.join(' · ')}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Filter Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1 pb-3 border-b border-[#2C2621]/12">
                  <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
                    <button
                      type="button"
                      onClick={() => setOnlyLowCalorieFilter(false)}
                      className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                        !onlyLowCalorieFilter
                          ? 'bg-[#2C2621] text-[#FFFFF0]'
                          : 'bg-white/60 text-[#2C2621]/75 border border-[#2C2621]/15 hover:border-[#2C2621]/30'
                      }`}
                    >
                      <Utensils className="w-3.5 h-3.5" />
                      <span>{isMy ? 'ဟင်းလျာအားလုံး' : 'All Dishes'}</span>
                      <span className="font-mono text-[11px] opacity-75">
                        ({generationResult.recipes.length})
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setOnlyLowCalorieFilter(true)}
                      className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                        onlyLowCalorieFilter
                          ? 'bg-[#3F624D] text-[#FFFFF0]'
                          : 'bg-[#3F624D]/10 text-[#3F624D] border border-[#3F624D]/25 hover:bg-[#3F624D]/15'
                      }`}
                    >
                      <Salad className="w-3.5 h-3.5" />
                      <span>{isMy ? 'ကယ်လိုရီနည်း သီးသန့်' : 'Low-Calorie Only'}</span>
                      <span className="font-mono text-[11px]">
                        ({generationResult.recipes.filter(isRecipeLowCalorie).length})
                      </span>
                    </button>
                  </div>

                  <span className="text-xs text-[#2C2621]/55">
                    {isMy ? 'ဟင်းလျာ ၁ ပွဲစီ၏ Calorie တိကျစွာ တွက်ချက်ထားသည်' : 'Precise calculated calories per serving'}
                  </span>
                </div>

                {/* Recipe Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {filteredRecipes?.map((recipe) => (
                    <RecipeCard
                      key={recipe.id}
                      recipe={recipe}
                      language={language}
                      onSelectRecipe={(r) => setSelectedRecipeForDetail(r)}
                      onStartCooking={(r) => setSelectedRecipeForCooking(r)}
                      onToggleBookmark={(r) => toggleBookmark(r)}
                      isBookmarked={isRecipeBookmarked(recipe)}
                    />
                  ))}
                </div>

                {/* Dedicated Low-Calorie Separate Section */}
                <div className="mt-10 pt-8 border-t border-[#2C2621]/15">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                    <div>
                      <span className="ivory-label text-[#3F624D] block mb-1">
                        {isMy ? 'သီးသန့် အထူးကဏ္ဍ · < 350 kcal' : 'Dedicated Section · < 350 kcal'}
                      </span>
                      <h3 className="text-xl sm:text-2xl font-bold text-[#2C2621]">
                        {isMy ? 'ကယ်လိုရီနည်းသော ဟင်းချက်နည်းများ' : 'Low-Calorie Healthy Recipes'}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('low-calorie');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="self-start sm:self-auto text-xs font-semibold text-[#3F624D] bg-[#3F624D]/10 hover:bg-[#3F624D]/18 px-4 py-2 rounded-md border border-[#3F624D]/25 flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <span>{isMy ? 'ကယ်လိုရီနည်း အားလုံးကြည့်မည်' : 'Explore All Low-Calorie'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <LowCalorieSection
                    language={language}
                    onSelectRecipe={(r) => setSelectedRecipeForDetail(r)}
                    onStartCooking={(r) => setSelectedRecipeForCooking(r)}
                    onToggleBookmark={(r) => toggleBookmark(r)}
                    isBookmarked={(r) => isRecipeBookmarked(r)}
                    onLoadIntoGenerator={handleLoadTemplateIntoGenerator}
                    customRecipes={generationResult.recipes.filter(isRecipeLowCalorie)}
                  />
                </div>
              </section>
            )}

            {/* Variation 4 Two-Column Architectural Feature Grid (when no results yet) */}
            {!generationResult && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Card 1: Smart Snap */}
                  <button
                    type="button"
                    onClick={() => setTriggerPhotoUploadCount((c) => c + 1)}
                    className="ivory-card rounded-xl p-7 text-left hover:border-[#2C2621]/30 transition-all cursor-pointer group flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="ivory-label">[02] Vision AI</span>
                        <Camera className="w-4 h-4 text-[#C19A6B]" />
                      </div>
                      <h3 className="text-xl font-bold text-[#2C2621] group-hover:text-[#8A673D] transition-colors">
                        {isMy ? 'Smart Snap · ဓာတ်ပုံဖြင့် ရှာဖွေပါ' : 'Smart Snap'}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#2C2621]/65 leading-relaxed">
                        {isMy
                          ? 'ရေခဲသေတ္တာ သို့မဟုတ် မီးဖိုချောင်ရှိ ဟင်းချက်စရာ ပစ္စည်းများကို ဓာတ်ပုံရိုက်တင်ပေးရုံဖြင့် AI က အလိုအလျောက် စကင်န်ဖတ်ပေးပါမည်။'
                          : 'Upload a photo of your fridge, and let our vision AI detect what you have.'}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-[#2C2621] flex items-center gap-1.5">
                      <span>{isMy ? 'ဓာတ်ပုံတင်မည်' : 'Upload Kitchen Photo'}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#C19A6B] group-hover:translate-x-1 transition-transform" />
                    </span>
                  </button>

                  {/* Card 2: Healthy Picks */}
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('low-calorie');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="ivory-card rounded-xl p-7 text-left hover:border-[#3F624D]/45 transition-all cursor-pointer group flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="ivory-label text-[#3F624D]">[03] Under 350 kcal</span>
                        <Salad className="w-4 h-4 text-[#3F624D]" />
                      </div>
                      <h3 className="text-xl font-bold text-[#2C2621] group-hover:text-[#3F624D] transition-colors">
                        {isMy ? 'Healthy Picks · ကယ်လိုရီနည်း ဟင်းလျာများ' : 'Healthy Picks'}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#2C2621]/65 leading-relaxed">
                        {isMy
                          ? 'ကယ်လိုရီနည်းသော မြန်မာ့ရိုးရာ ချဉ်ရည်၊ အသုပ်နှင့် ငါးပေါင်း ကျန်းမာရေး ဟင်းချက်နည်းများကို သီးသန့်ရွေးချယ် ကြည့်ရှုနိုင်ပါသည်။'
                          : 'Curated calorie-conscious recipes tailored to your available items.'}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-[#3F624D] flex items-center gap-1.5">
                      <span>{isMy ? 'ကယ်လိုရီနည်း ကြည့်မည်' : 'Browse Healthy Picks'}</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </button>
                </div>

                {/* Secondary Quiet Editorial Strip for 10 Curated Classics */}
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('templates');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="w-full ivory-card rounded-xl px-6 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 hover:border-[#C19A6B] transition-all cursor-pointer group text-left"
                >
                  <div className="space-y-1">
                    <span className="ivory-label">[04] Curated Classics · 10 Recipes</span>
                    <h3 className="text-base sm:text-lg font-bold text-[#2C2621]">
                      {isMy
                        ? 'မာလာရှမ်းကောနှင့် နိုင်ငံတကာ နာမည်ကြီး ဟင်းချက်နည်း ၁၀ မျိုး'
                        : '10 Ready-to-Cook Classics (Myanmar, Thai, Mala & International)'}
                    </h3>
                  </div>
                  <span className="text-xs font-semibold px-4 py-2 rounded-md bg-[#2C2621] text-[#FFFFF0] flex items-center gap-1.5 shrink-0">
                    <span>{isMy ? 'ချက်နည်း ၁၀ မျိုး ကြည့်မည်' : 'View Classics'}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#C19A6B] group-hover:translate-x-1 transition-transform" />
                  </span>
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer — Purely "Your Private Chef" */}
      <footer className="mt-8 border-t border-[#2C2621]/10 bg-[#FFFFF0] py-7 text-center text-xs text-[#2C2621]/55">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 font-serif font-bold text-sm text-[#2C2621]">
            <ChefLogo size="sm" variant="minimal-dark" />
            <span>Your Private Chef</span>
          </div>
          <p className="text-[#2C2621]/55">
            {isMy
              ? '© Your Private Chef — သင့်မီးဖိုချောင်မှ အကောင်းဆုံး ဟင်းလျာများဆီသို့'
              : '© Your Private Chef. All rights reserved.'}
          </p>
        </div>
      </footer>

      {/* Mobile Bottom Navigation Bar */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FFFFF0]/95 backdrop-blur-md border-t border-[#2C2621]/12 px-1 py-1.5 flex items-center justify-around shadow-lg pb-safe">
        <button
          type="button"
          onClick={() => {
            setActiveTab('generator');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`flex flex-col items-center justify-center p-1 rounded-lg text-[10px] font-semibold transition-colors min-h-[44px] min-w-[56px] cursor-pointer ${
            activeTab === 'generator' ? 'text-[#2C2621] bg-[#C19A6B]/20' : 'text-[#2C2621]/55'
          }`}
        >
          <Sparkles className="w-4 h-4 shrink-0" />
          <span className="mt-0.5">{isMy ? 'AI စားဖိုမှူး' : 'AI Chef'}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab('low-calorie');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`flex flex-col items-center justify-center p-1 rounded-lg text-[10px] font-semibold transition-colors min-h-[44px] min-w-[56px] cursor-pointer ${
            activeTab === 'low-calorie' ? 'text-[#3F624D] bg-[#3F624D]/12' : 'text-[#2C2621]/55'
          }`}
        >
          <Salad className="w-4 h-4 shrink-0" />
          <span className="mt-0.5">{isMy ? 'Calorie နည်း' : 'Healthy'}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab('templates');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`flex flex-col items-center justify-center p-1 rounded-lg text-[10px] font-semibold transition-colors min-h-[44px] min-w-[56px] cursor-pointer ${
            activeTab === 'templates' ? 'text-[#2C2621] bg-[#C19A6B]/20' : 'text-[#2C2621]/55'
          }`}
        >
          <BookOpen className="w-4 h-4 shrink-0" />
          <span className="mt-0.5">{isMy ? 'ချက်နည်း ၁၀' : 'Classics'}</span>
        </button>

        <button
          type="button"
          onClick={() => setShowBookmarksModal(true)}
          className="flex flex-col items-center justify-center p-1 rounded-lg text-[10px] font-semibold text-[#2C2621]/55 hover:text-[#2C2621] transition-colors min-h-[44px] min-w-[56px] cursor-pointer relative"
        >
          <div className="relative">
            <Bookmark className="w-4 h-4 shrink-0" />
            {bookmarkedRecipes.length > 0 && (
              <span className="absolute -top-1 -right-2 bg-[#2C2621] text-[#C19A6B] text-[9px] w-3.5 h-3.5 rounded-full flex items-center justify-center font-bold">
                {bookmarkedRecipes.length}
              </span>
            )}
          </div>
          <span className="mt-0.5">{isMy ? 'မှတ်ထားသော' : 'Saved'}</span>
        </button>

        <button
          type="button"
          onClick={handleCycleLanguage}
          className="flex flex-col items-center justify-center p-1.5 rounded-lg text-[11px] font-semibold text-[#2C2621]/65 hover:text-[#2C2621] transition-colors min-h-[44px] min-w-[60px] cursor-pointer"
          title="Switch Language"
        >
          <Languages className="w-4 h-4 shrink-0 text-[#C19A6B]" />
          <span className="mt-0.5 flex items-center gap-0.5">
            <span>{activeLangMeta.flag}</span>
            <span>{activeLangMeta.code.toUpperCase()}</span>
          </span>
        </button>
      </div>

      {/* Modals */}
      {selectedRecipeForDetail && (
        <RecipeDetailModal
          recipe={selectedRecipeForDetail}
          language={language}
          onClose={() => setSelectedRecipeForDetail(null)}
          onStartCooking={(r) => {
            setSelectedRecipeForDetail(null);
            setSelectedRecipeForCooking(r);
          }}
          onToggleBookmark={(r) => toggleBookmark(r)}
          isBookmarked={isRecipeBookmarked(selectedRecipeForDetail)}
        />
      )}

      {selectedRecipeForCooking && (
        <CookingModeModal
          recipe={selectedRecipeForCooking}
          language={language}
          onClose={() => setSelectedRecipeForCooking(null)}
        />
      )}

      {showBookmarksModal && (
        <BookmarksView
          language={language}
          bookmarkedRecipes={bookmarkedRecipes}
          onClose={() => setShowBookmarksModal(false)}
          onSelectRecipe={(r) => {
            setShowBookmarksModal(false);
            setSelectedRecipeForDetail(r);
          }}
          onStartCooking={(r) => {
            setShowBookmarksModal(false);
            setSelectedRecipeForCooking(r);
          }}
          onRemoveBookmark={(id) => {
            setBookmarkedRecipes((prev) => prev.filter((r) => r.id !== id));
          }}
        />
      )}
    </div>
  );
}
