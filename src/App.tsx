/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  ChefHat,
  Sparkles,
  Utensils,
  BookOpen,
  AlertCircle,
  Clock,
  Camera,
  Bookmark,
  Languages,
  Flame,
  ArrowRight,
  Salad,
  Scale,
  Heart,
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
import { isRecipeLowCalorie, parseKcalNumber } from './utils/calorieCalculator';

export default function App() {
  const [language, setLanguage] = useState<SupportedLanguage>('my');
  const isMy = language === 'my';

  // Recipe generation state
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Active generated results
  const [generationResult, setGenerationResult] = useState<GenerationResult | null>(null);
  const [activeFilterCategory, setActiveFilterCategory] = useState<string>('all');
  const [onlyLowCalorieFilter, setOnlyLowCalorieFilter] = useState(false);
  const [selectedModel, setSelectedModel] = useState<string>('gemini-flash-latest');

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

  // Generate recipe via Express backend calling Gemini / OpenRouter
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

    // Dynamic rotating status text for better user perception
    const statusInterval = setInterval(() => {
      setLoadingMessage((prev) => {
        if (prev.includes('စစ်ဆေး')) {
          return isMy
            ? 'အရသာအရှိဆုံး မြန်မာဟင်းချက်နည်းများကို ပြင်ဆင်နေပါသည်...'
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
        console.warn('API error, attempting smart culinary recipe formulation fallback...');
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
      // Even if fetch completely failed (e.g. offline/network issue), provide matching recipes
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
    if (model.includes('gemini-4-argon')) return 'Google Gemini 4 Argon';
    return 'Google Gemini';
  };

  const activeLangMeta = SUPPORTED_LANGUAGES.find((l) => l.code === language) || SUPPORTED_LANGUAGES[0];

  return (
    <div className="min-h-screen flex flex-col bg-[#faf8f5] text-stone-900 selection:bg-amber-200 selection:text-amber-900 font-sans">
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
      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-8 pb-24 sm:pb-12">
        {/* Navigation Tabs between AI Generator, Low-Calorie Section, and 10 Curated Templates */}
        <div className="flex items-center justify-center mb-4 sm:mb-6">
          <div className="bg-white p-1 rounded-2xl border border-amber-200/90 shadow-xs flex items-center gap-1 max-w-lg w-full">
            <button
              type="button"
              onClick={() => setActiveTab('generator')}
              className={`flex-1 py-2 sm:py-2.5 px-2 sm:px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer min-h-[40px] ${
                activeTab === 'generator'
                  ? 'bg-amber-600 text-white shadow-md shadow-amber-600/20'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50'
              }`}
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span className="truncate">
                {isMy ? 'AI စားဖိုမှူး' : 'AI Chef'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('low-calorie')}
              className={`flex-1 py-2 sm:py-2.5 px-2 sm:px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer min-h-[40px] ${
                activeTab === 'low-calorie'
                  ? 'bg-emerald-700 text-white shadow-md shadow-emerald-700/20'
                  : 'text-stone-600 hover:text-emerald-800 hover:bg-emerald-50/50'
              }`}
            >
              <Salad className="w-4 h-4 shrink-0 text-emerald-300" />
              <span className="truncate">{isMy ? 'Calorie နည်း' : 'Low-Calorie'}</span>
              <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded-full font-black border border-emerald-300 shrink-0 hidden sm:inline">
                &lt;350
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('templates')}
              className={`flex-1 py-2 sm:py-2.5 px-2 sm:px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer min-h-[40px] ${
                activeTab === 'templates'
                  ? 'bg-gradient-to-r from-red-600 to-amber-600 text-white shadow-md shadow-red-600/20'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50'
              }`}
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span className="truncate">{isMy ? 'Templates' : 'Templates'}</span>
              <span className="text-[10px] bg-red-100 text-red-700 px-1.5 py-0.2 rounded-full font-black border border-red-200 shrink-0 hidden sm:inline">
                ၁၀
              </span>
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
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Input Form Section */}
            <IngredientInputSection
              language={language}
              onGenerate={handleGenerate}
              isLoading={isLoading}
              loadingMessage={loadingMessage}
              selectedModel={selectedModel}
              onSelectModel={setSelectedModel}
            />

            {/* Error Alert */}
            {errorMessage && (
              <div className="p-3.5 sm:p-4 rounded-2xl bg-rose-50 border border-rose-300 text-rose-800 text-xs sm:text-sm flex items-start justify-between gap-3 shadow-xs">
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <strong className="font-bold block">
                      {isMy ? 'အသိပေးချက်' : 'Notice'}
                    </strong>
                    <p className="mt-0.5 leading-relaxed">{errorMessage}</p>
                  </div>
                </div>
                <button
                  onClick={() => setErrorMessage(null)}
                  className="text-rose-600 hover:text-rose-900 text-xs font-bold underline shrink-0 cursor-pointer min-h-[36px] flex items-center"
                >
                  {isMy ? 'ပိတ်မည်' : 'Dismiss'}
                </button>
              </div>
            )}

            {/* Generated Recipes Section */}
            {generationResult && generationResult.recipes && (
              <section id="recipes-result-anchor" className="space-y-5 sm:space-y-6 pt-2 animate-in fade-in duration-300">
                {/* Kitchen Summary & AI Chef Greeting */}
                <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-stone-200/90 shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3 sm:gap-3.5 min-w-0">
                    <ChefLogo size="lg" variant="minimal-dark" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                          Your Private Chef • {isMy ? 'အကြံပြုချက်' : 'Recommendation'}
                        </span>
                        <span className="text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold">
                          {generationResult.recipes.length} {isMy ? 'မျိုး' : 'dishes'}
                        </span>
                      </div>
                      <h2 className="text-base sm:text-xl font-bold text-stone-900 leading-snug">
                        {isMy
                          ? 'သင့်မီးဖိုချောင်အတွက် အကောင်းဆုံး ဟင်းလျာများ'
                          : 'Recommended Dishes for Your Kitchen'}
                      </h2>
                      {generationResult.kitchenSummary && (
                        <p className="text-xs sm:text-sm text-stone-600 mt-1 max-w-2xl leading-relaxed">
                          {generationResult.kitchenSummary}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Detected Ingredients tag list */}
                  {generationResult.detectedIngredients && generationResult.detectedIngredients.length > 0 && (
                    <div className="bg-amber-50/80 p-3 rounded-2xl border border-amber-200 sm:max-w-xs w-full shrink-0">
                      <span className="text-[11px] font-bold text-amber-900 block mb-1">
                        {isMy ? 'တွေ့ရှိသော ပစ္စည်းများ:' : 'Identified Ingredients:'}
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {generationResult.detectedIngredients.map((ing, i) => (
                          <span
                            key={i}
                            className="text-[11px] px-2 py-0.5 rounded-md bg-white text-stone-700 border border-amber-200 font-medium"
                          >
                            {isMy ? ing.nameMy : ing.nameEn}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Prominent Food Incompatibility Warnings if clashing ingredients are detected */}
                {generationResult.foodConflictWarnings && generationResult.foodConflictWarnings.length > 0 && (
                  <div className="p-4 sm:p-5 rounded-2xl sm:rounded-3xl bg-rose-50 border-2 border-rose-300 text-rose-950 space-y-2.5 shadow-sm">
                    <div className="flex items-center gap-2 text-rose-800 font-extrabold text-sm sm:text-base">
                      <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
                      <span>{getUIText('foodConflictAlertTitle', language)}</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                      {generationResult.foodConflictWarnings.map((alert, idx) => (
                        <div key={idx} className="bg-white p-3.5 rounded-xl border border-rose-200 text-xs space-y-1 shadow-xs">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-rose-900">{alert.title}</span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-rose-100 text-rose-800 shrink-0">
                              {alert.severity} Hazard
                            </span>
                          </div>
                          <p className="text-stone-700 text-xs leading-relaxed">{alert.description}</p>
                          <div className="pt-1 flex flex-wrap items-center gap-1">
                            <span className="text-[10px] text-stone-500 font-semibold">
                              {isMy ? 'မတည့်သောပစ္စည်းများ:' : 'Clashing ingredients:'}
                            </span>
                            {alert.ingredientsInvolved.map((ing, iIdx) => (
                              <span key={iIdx} className="text-[10px] bg-rose-100 text-rose-900 font-bold px-1.5 py-0.5 rounded-md">
                                ⚠️ {ing}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Filter and Mode Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 pb-1 border-b border-stone-200/80">
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
                    <button
                      type="button"
                      onClick={() => setOnlyLowCalorieFilter(false)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                        !onlyLowCalorieFilter
                          ? 'bg-amber-600 text-white shadow-xs'
                          : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                      }`}
                    >
                      <Utensils className="w-3.5 h-3.5" />
                      <span>{isMy ? 'ဟင်းလျာအားလုံး' : 'All Dishes'}</span>
                      <span className="text-[10px] bg-black/15 px-1.5 py-0.2 rounded-full ml-0.5">
                        {generationResult.recipes.length}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setOnlyLowCalorieFilter(true)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                        onlyLowCalorieFilter
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : 'bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100'
                      }`}
                    >
                      <Salad className="w-3.5 h-3.5" />
                      <span>{isMy ? '🥗 ကယ်လိုရီနည်း သီးသန့်' : 'Low-Calorie Only'}</span>
                      <span className="text-[10px] bg-emerald-200/60 text-emerald-950 font-black px-1.5 py-0.2 rounded-full">
                        {generationResult.recipes.filter(isRecipeLowCalorie).length} {isMy ? 'မျိုး' : ''}
                      </span>
                    </button>
                  </div>

                  <span className="text-xs text-stone-500 font-medium">
                    {isMy ? 'ဟင်းလျာ ၁ ပွဲစီ၏ Calorie တိကျစွာ တွက်ချက်ထားသည်' : 'Precise calculated calories per serving'}
                  </span>
                </div>

                {/* Recipe Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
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
                <div className="mt-8 pt-8 border-t-2 border-emerald-200">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                        <Salad className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-black uppercase tracking-wider text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                            {isMy ? 'သီးသန့် အထူးကဏ္ဍ' : 'Dedicated Section'}
                          </span>
                          <span className="text-xs font-bold text-amber-700">
                            🔥 &lt; 350 kcal
                          </span>
                        </div>
                        <h3 className="text-base sm:text-xl font-black text-stone-900 mt-0.5">
                          {isMy ? 'ကယ်လိုရီနည်းသော ဟင်းချက်နည်းများ' : 'Low-Calorie Healthy Recipes'}
                        </h3>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('low-calorie');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="self-start sm:self-auto text-xs font-bold text-emerald-800 bg-emerald-100 hover:bg-emerald-200 px-3.5 py-2 rounded-xl border border-emerald-300 flex items-center gap-1.5 transition-colors cursor-pointer"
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

            {/* Home Highlights when no results yet */}
            {!generationResult && (
              <div className="space-y-6 pt-2">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-5 text-stone-700">
                  <div className="bg-white p-4 sm:p-5 rounded-2xl sm:rounded-3xl border border-amber-200/60 shadow-xs flex items-start gap-3 sm:gap-4">
                    <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                      <Camera className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-stone-900 mb-1">
                        {isMy ? '၁။ ဓာတ်ပုံရိုက်ပို့ပါ' : '1. Snap a Photo'}
                      </h4>
                      <p className="text-xs text-stone-500 leading-relaxed">
                        {isMy
                          ? 'ရေခဲသေတ္တာ သို့မဟုတ် မီးဖိုချောင်ရှိ ဟင်းချက်စရာ ပစ္စည်းများကို ဓာတ်ပုံရိုက်တင်ပေးပါ။'
                          : 'Take a picture of fridge or kitchen shelf ingredients.'}
                      </p>
                    </div>
                  </div>

                  <div className="bg-white p-4 sm:p-5 rounded-2xl sm:rounded-3xl border border-amber-200/60 shadow-xs flex items-start gap-3 sm:gap-4">
                    <div className="w-10 h-10 rounded-2xl bg-orange-100 text-orange-700 flex items-center justify-center shrink-0">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-stone-900 mb-1">
                        {isMy ? '၂။ ချက်နည်းရယူပါ' : '2. Instant Recipes'}
                      </h4>
                      <p className="text-xs text-stone-500 leading-relaxed">
                        {isMy
                          ? 'ရှိသောပစ္စည်းများဖြင့် အံဝင်ဂွင်ကျဖြစ်မည့် မြန်မာဟင်း၊ ဆီပြန်ဟင်းများကို AI က ဖော်ထုတ်ပေးမည်။'
                          : 'AI formulates step-by-step Myanmar traditional and quick dishes.'}
                      </p>
                    </div>
                  </div>

                  <div className="bg-white p-4 sm:p-5 rounded-2xl sm:rounded-3xl border border-amber-200/60 shadow-xs flex items-start gap-3 sm:gap-4">
                    <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                      <Clock className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-stone-900 mb-1">
                        {isMy ? '၃။ အချိန်မှတ်ချက်ပါ' : '3. Kitchen Timers'}
                      </h4>
                      <p className="text-xs text-stone-500 leading-relaxed">
                        {isMy
                          ? 'စာလုံးကြီးကြီး၊ အချိန်မှတ်နာရီ (Timer) နှင့် အသံဖတ်ရှုမှုဖြင့် လက်တွေ့ချက်ပြုတ်နိုင်သည်။'
                          : 'Hands-free cooking assistant with step timers and voice audio.'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Banner Callout to 10 Curated Templates */}
                <div
                  onClick={() => {
                    setActiveTab('templates');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="bg-gradient-to-r from-red-600 via-orange-600 to-amber-600 rounded-2xl sm:rounded-3xl p-4 sm:p-6 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg shadow-orange-600/20 cursor-pointer hover:shadow-xl transition-all group"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center text-white shrink-0 group-hover:scale-105 transition-transform">
                      <Flame className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-[11px] font-black uppercase tracking-wider bg-white text-red-600 px-2 py-0.5 rounded-full">
                          🔥 {isMy ? 'အသင့်သုံး Templates' : 'Curated Templates'}
                        </span>
                        <span className="text-xs font-semibold text-white/90">
                          {isMy ? 'မာလာရှမ်းကော အပါအဝင် ၁၀ မျိုး' : '10 Recipes incl. Mala'}
                        </span>
                      </div>
                      <h3 className="text-base sm:text-xl font-black">
                        {isMy
                          ? 'မာလာရှမ်းကောနှင့် နာမည်ကြီး မြန်မာဟင်းချက်နည်း ၁၀ မျိုး ကြည့်ရန် နှိပ်ပါ'
                          : 'Explore 10 Ready-to-Cook Myanmar Recipes (Mala Xiang Guo)'}
                      </h3>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold bg-white text-stone-900 px-4 py-2 rounded-xl shrink-0 group-hover:bg-amber-50 transition-colors">
                    <span>{isMy ? 'ချက်နည်း ၁၀ မျိုး ကြည့်မည်' : 'View Templates'}</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>

                {/* Banner Callout to Low-Calorie Section */}
                <div
                  onClick={() => {
                    setActiveTab('low-calorie');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="bg-gradient-to-r from-emerald-700 via-teal-700 to-emerald-800 rounded-2xl sm:rounded-3xl p-4 sm:p-6 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg shadow-emerald-800/20 cursor-pointer hover:shadow-xl transition-all group"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center text-white shrink-0 group-hover:scale-105 transition-transform">
                      <Salad className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-[11px] font-black uppercase tracking-wider bg-white text-emerald-800 px-2 py-0.5 rounded-full">
                          🥗 {isMy ? 'ကယ်လိုရီနည်း အထူးကဏ္ဍ' : 'Low-Calorie Section'}
                        </span>
                        <span className="text-xs font-semibold text-emerald-100">
                          🔥 &lt; 350 kcal
                        </span>
                      </div>
                      <h3 className="text-base sm:text-xl font-black">
                        {isMy
                          ? 'ကယ်လိုရီနည်းသော မြန်မာ့ရိုးရာ ချဉ်ရည်၊ အသုပ်နှင့် ငါးပေါင်းများ ကြည့်ရန် နှိပ်ပါ'
                          : 'Discover Delicious Low-Calorie & Healthy Dishes under 350 kcal'}
                      </h3>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold bg-white text-emerald-950 px-4 py-2 rounded-xl shrink-0 group-hover:bg-emerald-50 transition-colors">
                    <span>{isMy ? 'ကယ်လိုရီနည်း ကြည့်မည်' : 'Browse Low-Calorie'}</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-8 sm:mt-12 border-t border-stone-200/80 bg-white py-6 text-center text-xs text-stone-500">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 font-bold text-stone-800">
            <ChefLogo size="sm" variant="minimal-dark" />
            <div className="flex items-center gap-2">
              <span>{isMy ? 'မီးဖိုချောင် စားဖိုမှူး AI' : 'Kitchen Chef AI'}</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-stone-900 text-amber-300 border border-stone-800">
                Your Private Chef
              </span>
            </div>
          </div>
          <p className="text-stone-400">
            {isMy
              ? 'သင့်မီးဖိုချောင်ရှိ ပါဝင်ပစ္စည်းများဖြင့် အဆင့်ဆင့် ဟင်းချက်နည်းများ ညွှန်ပြပေးသော ကိုယ်ပိုင် စားဖိုမှူး AI လက်ထောက်'
              : 'Your private culinary assistant turning pantry ingredients into gourmet home-cooked meals.'}
          </p>
        </div>
      </footer>

      {/* Mobile Bottom Navigation Bar (Visible only on mobile devices < 640px) */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-amber-200/80 px-1 py-1.5 flex items-center justify-around shadow-lg pb-safe">
        <button
          type="button"
          onClick={() => {
            setActiveTab('generator');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`flex flex-col items-center justify-center p-1 rounded-xl text-[10px] font-bold transition-colors min-h-[44px] min-w-[56px] cursor-pointer ${
            activeTab === 'generator' ? 'text-amber-700 bg-amber-50' : 'text-stone-500 hover:text-stone-800'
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
          className={`flex flex-col items-center justify-center p-1 rounded-xl text-[10px] font-bold transition-colors min-h-[44px] min-w-[56px] cursor-pointer ${
            activeTab === 'low-calorie' ? 'text-emerald-700 bg-emerald-50' : 'text-stone-500 hover:text-emerald-800'
          }`}
        >
          <Salad className="w-4 h-4 shrink-0" />
          <span className="mt-0.5">{isMy ? 'Calorie နည်း' : 'Low-Cal'}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab('templates');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`flex flex-col items-center justify-center p-1 rounded-xl text-[10px] font-bold transition-colors min-h-[44px] min-w-[56px] cursor-pointer relative ${
            activeTab === 'templates' ? 'text-red-700 bg-red-50' : 'text-stone-500 hover:text-stone-800'
          }`}
        >
          <div className="relative">
            <BookOpen className="w-4 h-4 shrink-0" />
            <span className="absolute -top-1 -right-2 w-2 h-2 bg-red-600 rounded-full" />
          </div>
          <span className="mt-0.5">{isMy ? 'ချက်နည်း ၁၀' : 'Templates'}</span>
        </button>

        <button
          type="button"
          onClick={() => setShowBookmarksModal(true)}
          className="flex flex-col items-center justify-center p-1 rounded-xl text-[10px] font-bold text-stone-500 hover:text-stone-800 transition-colors min-h-[44px] min-w-[56px] cursor-pointer relative"
        >
          <div className="relative">
            <Bookmark className="w-4 h-4 shrink-0" />
            {bookmarkedRecipes.length > 0 && (
              <span className="absolute -top-1 -right-2 bg-amber-600 text-white text-[9px] w-3.5 h-3.5 rounded-full flex items-center justify-center font-bold">
                {bookmarkedRecipes.length}
              </span>
            )}
          </div>
          <span className="mt-0.5">{isMy ? 'မှတ်ထားသော' : 'Saved'}</span>
        </button>


        <button
          type="button"
          onClick={handleCycleLanguage}
          className="flex flex-col items-center justify-center p-1.5 rounded-xl text-[11px] font-bold text-stone-500 hover:text-amber-800 transition-colors min-h-[44px] min-w-[64px] cursor-pointer"
          title="Switch Language"
        >
          <Languages className="w-4 h-4 shrink-0 text-amber-700" />
          <span className="mt-0.5 flex items-center gap-0.5">
            <span>{activeLangMeta.flag}</span>
            <span>{activeLangMeta.code.toUpperCase()}</span>
          </span>
        </button>
      </div>

      {/* Modals */}
      {/* 1. Recipe Detail Modal */}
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

      {/* 2. Interactive Hands-free Cooking Mode Modal */}
      {selectedRecipeForCooking && (
        <CookingModeModal
          recipe={selectedRecipeForCooking}
          language={language}
          onClose={() => setSelectedRecipeForCooking(null)}
        />
      )}

      {/* 3. Bookmarks / Saved Recipes Modal */}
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
