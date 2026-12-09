import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Shuffle,
} from 'lucide-react';
import { GenerationResult, Recipe, SupportedLanguage } from '../types';
import { isRecipeLowCalorie } from '../utils/calorieCalculator';
import { IngredientInputSection } from './IngredientInputSection';
import { GeneratedRecipesSection } from './GeneratedRecipesSection';
import { LowCalorieSection } from './LowCalorieSection';

interface CookTogetherPageProps {
  language: SupportedLanguage;
  onBackHome: () => void;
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
  errorMessage: string | null;
  onDismissError: () => void;
  triggerPhotoUploadCount: number;
  generationResult: GenerationResult | null;
  onlyLowCalorieFilter: boolean;
  onToggleLowCalorieFilter: (val: boolean) => void;
  onSelectRecipe: (recipe: Recipe) => void;
  onStartCooking: (recipe: Recipe) => void;
  onToggleBookmark: (recipe: Recipe) => void;
  isBookmarked: (recipe: Recipe) => boolean;
  onOpenHealthyPicks: () => void;
  onLoadTemplateIntoGenerator: (ingredients: string[], cuisine: string) => void;
  isTranslating?: boolean;
}

export const CookTogetherPage: React.FC<CookTogetherPageProps> = ({
  language,
  onBackHome,
  onGenerate,
  isLoading,
  loadingMessage,
  errorMessage,
  onDismissError,
  triggerPhotoUploadCount,
  generationResult,
  onlyLowCalorieFilter,
  onToggleLowCalorieFilter,
  onSelectRecipe,
  onStartCooking,
  onToggleBookmark,
  isBookmarked,
  onOpenHealthyPicks,
  onLoadTemplateIntoGenerator,
  isTranslating = false,
}) => {
  const isMy = language === 'my';
  const [mysteryCount, setMysteryCount] = useState(0);
  const [remixCount, setRemixCount] = useState(0);

  return (
    <div id="your-chef-workspace" className="space-y-8 animate-in fade-in duration-200 scroll-mt-20">
      {/* Dedicated Page Header */}
      <section className="pb-6 border-b border-[#2C2621]/12 space-y-3">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2C2621]/70 hover:text-[#2C2621] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{isMy ? 'မူလစာမျက်နှာသို့ ပြန်သွားမည်' : 'Back to Home'}</span>
        </button>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2">
            <span className="ivory-label text-[#8A673D] block">
              {isMy ? 'Your Chef · ကိုယ့်မှာရှိတာလေးတွေနဲ့ ချက်မယ်' : 'Your Chef · Pantry Option Picker'}
            </span>
            <h1 className="font-serif font-bold text-3xl sm:text-4xl text-[#2C2621] leading-tight text-balance">
              Let’s Cook Something Together!
            </h1>
            <p className="text-xs sm:text-sm text-[#2C2621]/70 max-w-2xl leading-relaxed">
              {isMy
                ? 'အိမ်မှာ ရှိတဲ့ ဟင်းချက်ပစ္စည်းလေးတွေနဲ့ စားချင်တဲ့ အရသာ Mood ကို တစ်ချက်နှိပ်ရွေးရုံနဲ့ ချက်ချင်း ချက်လို့ရမယ့် ဟင်းလျာတွေ ကျလာမှာပါ။'
                : 'Pick the ingredients you have, set your flavor mood and cooking style, and discover instant recipes right beside your tray.'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setMysteryCount((c) => c + 1)}
            className="self-start lg:self-end inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2C2621] hover:bg-[#3f3730] text-[#FFFFF0] text-xs font-semibold shadow-sm transition-colors cursor-pointer shrink-0"
          >
            <Shuffle className="w-3.5 h-3.5 text-[#E5A33B] shrink-0" />
            <span>{isMy ? 'စားဖိုမှူး စိတ်ကြိုက် ရွေးပေးမယ်' : 'Chef’s Mystery Pick'}</span>
          </button>
        </div>
      </section>

      {/* Split Option-Picking Workspace */}
      <IngredientInputSection
        language={language}
        onGenerate={onGenerate}
        isLoading={isLoading}
        loadingMessage={loadingMessage}
        triggerPhotoUploadCount={triggerPhotoUploadCount}
        triggerMysteryCount={mysteryCount}
        triggerRemixCount={remixCount}
        layoutMode="split"
        onSelectMatchedRecipe={onSelectRecipe}
        onCookMatchedRecipe={onStartCooking}
      />

      {/* Error Alert */}
      {errorMessage && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-300 text-rose-900 text-xs sm:text-sm flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
            <div>
              <strong className="font-bold block">{isMy ? 'အသိပေးချက်' : 'Notice'}</strong>
              <p className="mt-0.5 leading-relaxed">{errorMessage}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onDismissError}
            className="text-rose-800 hover:text-rose-950 text-xs font-semibold underline shrink-0 cursor-pointer min-h-[36px] flex items-center"
          >
            {isMy ? 'ပိတ်မည်' : 'Dismiss'}
          </button>
        </div>
      )}

      {/* Custom Generated Recipes Results — Redesigned Master-Detail Atelier */}
      {generationResult && generationResult.recipes && generationResult.recipes.length > 0 && (
        <div className="space-y-10">
          <GeneratedRecipesSection
            id="recipes-result-anchor"
            result={generationResult}
            language={language}
            onlyLowCalorieFilter={onlyLowCalorieFilter}
            onToggleLowCalorieFilter={onToggleLowCalorieFilter}
            showFilters={true}
            onRemix={() => setRemixCount((c) => c + 1)}
            isLoading={isLoading}
            isTranslating={isTranslating}
            onSelectRecipe={onSelectRecipe}
            onStartCooking={onStartCooking}
            onToggleBookmark={onToggleBookmark}
            isBookmarked={isBookmarked}
          />

          <div className="pt-8 border-t border-[#2C2621]/15">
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
                onClick={onOpenHealthyPicks}
                className="self-start sm:self-auto text-xs font-semibold text-[#3F624D] bg-[#3F624D]/10 hover:bg-[#3F624D]/18 px-4 py-2 rounded-md border border-[#3F624D]/25 flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>{isMy ? 'ကယ်လိုရီနည်း အားလုံးကြည့်မည်' : 'Explore All Low-Calorie'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <LowCalorieSection
              language={language}
              onSelectRecipe={onSelectRecipe}
              onStartCooking={onStartCooking}
              onToggleBookmark={onToggleBookmark}
              isBookmarked={isBookmarked}
              onLoadIntoGenerator={onLoadTemplateIntoGenerator}
              customRecipes={generationResult.recipes.filter(isRecipeLowCalorie)}
            />
          </div>
        </div>
      )}
    </div>
  );
};
