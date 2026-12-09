import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  RotateCcw,
  Shuffle,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react';
import {
  GUIDED_COUNTRIES,
  GUIDED_PERSONAS,
  GUIDED_STYLES,
  GuidedCountryId,
  GuidedPersonaId,
  GuidedStyleId,
  getGuidedDishes,
} from '../data/guidedRecipes';
import { GenerationResult, Recipe, SupportedLanguage } from '../types';
import { GuidedDropdowns } from './GuidedDropdowns';
import { IngredientInputSection } from './IngredientInputSection';
import { RecipeCard } from './RecipeCard';
import { GeneratedRecipesSection } from './GeneratedRecipesSection';

interface StartCookingPageProps {
  language: SupportedLanguage;
  onBackHome: () => void;
  onSelectRecipe: (recipe: Recipe) => void;
  onStartCooking: (recipe: Recipe) => void;
  onToggleBookmark: (recipe: Recipe) => void;
  isBookmarked: (recipe: Recipe) => boolean;
  onGenerateAI: (payload: {
    ingredients: string[];
    pantryStaples: string[];
    imageBase64?: string;
    cuisineType: string;
    countryOrigin: string;
    cookingTimeMax: string;
    servings: number;
    dietary: string;
    model?: string;
    cookingPersona?: 'student' | 'homemaker';
  }) => void;
  aiResult: GenerationResult | null;
  isLoadingAI: boolean;
  loadingMessageAI: string;
  errorAI: string | null;
  onDismissErrorAI: () => void;
  isTranslatingAI?: boolean;
}

export const StartCookingPage: React.FC<StartCookingPageProps> = ({
  language,
  onBackHome,
  onSelectRecipe,
  onStartCooking,
  onToggleBookmark,
  isBookmarked,
  onGenerateAI,
  aiResult,
  isLoadingAI,
  loadingMessageAI,
  errorAI,
  onDismissErrorAI,
  isTranslatingAI = false,
}) => {
  const isMy = language === 'my';

  const [selectedCountry, setSelectedCountry] = useState<GuidedCountryId | null>(null);
  const [selectedStyle, setSelectedStyle] = useState<GuidedStyleId | null>(null);
  const [selectedPersona, setSelectedPersona] = useState<GuidedPersonaId | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  const selectedCountryMeta = GUIDED_COUNTRIES.find((c) => c.id === selectedCountry) || null;
  const selectedStyleMeta = GUIDED_STYLES.find((s) => s.id === selectedStyle) || null;
  const selectedPersonaMeta = GUIDED_PERSONAS.find((p) => p.id === selectedPersona) || null;

  const dishes: Recipe[] =
    selectedCountry && selectedStyle && selectedPersona
      ? getGuidedDishes(selectedCountry, selectedStyle, selectedPersona)
      : [];

  const handleSelectPersona = (id: GuidedPersonaId | null) => {
    const firstReveal = !selectedPersona && Boolean(id);
    setSelectedPersona(id);
    if (firstReveal && selectedCountry && selectedStyle) {
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    }
  };

  const handleResetAll = () => {
    setSelectedCountry(null);
    setSelectedStyle(null);
    setSelectedPersona(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleShuffleGuided = () => {
    const randCountry = GUIDED_COUNTRIES[Math.floor(Math.random() * GUIDED_COUNTRIES.length)];
    const randStyle = GUIDED_STYLES[Math.floor(Math.random() * GUIDED_STYLES.length)];
    const randPersona = GUIDED_PERSONAS[Math.floor(Math.random() * GUIDED_PERSONAS.length)];
    setSelectedCountry(randCountry.id);
    setSelectedStyle(randStyle.id);
    setSelectedPersona(randPersona.id);
    setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#2C2621]/12">
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2C2621]/70 hover:text-[#2C2621] transition-colors cursor-pointer mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{isMy ? 'မူလစာမျက်နှာသို့ ပြန်သွားမည်' : 'Back to Home'}</span>
          </button>
          <h1 className="font-serif font-bold text-2xl sm:text-3xl text-[#2C2621] leading-tight">
            {isMy ? 'ဘာချက်စားမလဲ အဆင့်ဆင့် ရွေးချယ်မယ်' : 'Choose What to Cook'}
          </h1>
          <p className="text-xs sm:text-sm text-[#2C2621]/65 max-w-2xl">
            {isMy
              ? 'အောက်က နိုင်ငံ၊ Style နဲ့ Profile Dropdown ၃ ခုကို နှိပ်ပြီး ရွေးလိုက်တာနဲ့ ဟင်း ၁၀ မျိုးနဲ့ ကိုယ့်အိမ်က ပစ္စည်းတွေနဲ့ ဟင်းဖန်တီးမှု ပေါ်လာပါမယ်။'
              : 'Use the three dropdowns below to choose your country, cooking style, and cook profile to reveal 10 tailored dishes plus a custom ingredient builder.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-center shrink-0">
          <button
            type="button"
            onClick={handleShuffleGuided}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2C2621] hover:bg-[#3f3730] text-xs font-semibold text-[#FFFFF0] transition-colors cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5 text-[#E5A33B]" />
            <span>{isMy ? 'ကျပန်း ရွေးကြည့်မယ်' : 'Surprise Combo'}</span>
          </button>

          {(selectedCountry || selectedStyle || selectedPersona) && (
            <button
              type="button"
              onClick={handleResetAll}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#2C2621]/20 bg-white/80 hover:bg-white text-xs font-semibold text-[#2C2621] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#C19A6B]" />
              <span>{isMy ? 'အစမှ ပြန်ရွေးမည်' : 'Reset Choices'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Interactive Dropdown Selectors: Country -> Style -> Profile */}
      <section className="ivory-card rounded-xl p-5 sm:p-6">
        <GuidedDropdowns
          language={language}
          selectedCountry={selectedCountry}
          onSelectCountry={(id) => setSelectedCountry(id as GuidedCountryId)}
          selectedStyle={selectedStyle}
          onSelectStyle={(id) => setSelectedStyle(id)}
          selectedPersona={selectedPersona}
          onSelectPersona={handleSelectPersona}
          includeAllCountry={false}
          includeAllStyle={false}
          allowClearPersona={false}
          autoAdvance={true}
          stepLabels={true}
        />
      </section>

      {/* Prompt state before all 3 dropdowns are selected */}
      {(!selectedCountryMeta || !selectedStyleMeta || !selectedPersonaMeta) && (
        <div className="ivory-card rounded-xl p-8 sm:p-10 text-center space-y-3 border-dashed">
          <div className="w-12 h-12 rounded-full bg-[#C19A6B]/15 text-[#8A673D] flex items-center justify-center mx-auto">
            <UtensilsCrossed className="w-6 h-6" />
          </div>
          <h2 className="font-serif font-bold text-lg sm:text-xl text-[#2C2621]">
            {isMy
              ? 'အပေါ်က နိုင်ငံ၊ Style နဲ့ Profile ၃ ခုလုံးကို နှိပ်ပြီး ရွေးချယ်ပေးပါ'
              : 'Select Country, Cooking Style, and Profile Above'}
          </h2>
          <p className="text-xs sm:text-sm text-[#2C2621]/65 max-w-lg mx-auto leading-relaxed">
            {isMy
              ? 'နိုင်ငံ (ထိုင်း၊ မြန်မာ၊ Spain၊ Cambodia၊ Lao၊ တရုတ်)၊ အချက်အပြုတ် Style (အကြော်၊ အပြုတ်၊ အသုပ်၊ Curry) နဲ့ ကျောင်းသား/အိမ်ရှင်မ Profile ရွေးပြီးတာနဲ့ ဟင်း ၁၀ မျိုးနဲ့ AI ဟင်းဖန်တီးမှု ကျလာပါမယ်။'
              : 'Pick your country cuisine, dish style (Fry, Soup, Salad, or Curry), and profile (Student or Homemaker) from the dropdowns above to reveal 10 dishes and the AI kitchen builder.'}
          </p>
        </div>
      )}

      {/* RESULTS: 10 Tailored Dishes + AI Ingredient Generator Below */}
      {selectedCountryMeta && selectedStyleMeta && selectedPersonaMeta && (
        <div ref={resultsRef} className="space-y-12 pt-2 animate-in fade-in duration-300 scroll-mt-20">
          {/* 10 Recommended Dishes Section */}
          <section className="space-y-6">
            <div className="ivory-card rounded-xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="ivory-label text-[#8A673D] block">
                  {selectedCountryMeta.flag} {isMy ? selectedCountryMeta.nameMy : selectedCountryMeta.nameEn} · {selectedStyleMeta.labelMy} · {selectedPersonaMeta.labelMy}
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-[#2C2621]">
                  {selectedPersona === 'student'
                    ? isMy
                      ? `ကျောင်းသားများအတွက် လွယ်ကူလျင်မြန် ${selectedCountryMeta.nameMy} ${selectedStyleMeta.labelMy} ဟင်း ၁၀ မျိုး`
                      : `10 Quick & Easy ${selectedCountryMeta.nameEn} ${selectedStyleMeta.labelEn} Dishes for Students`
                    : isMy
                    ? `အိမ်ရှင်မများအတွက် ဖွယ်ဖွယ်ရာရာ ${selectedCountryMeta.nameMy} ${selectedStyleMeta.labelMy} ဟင်း ၁၀ မျိုး`
                    : `10 Hearty Family ${selectedCountryMeta.nameEn} ${selectedStyleMeta.labelEn} Dishes for Homemakers`}
                </h2>
                <p className="text-xs sm:text-sm text-[#2C2621]/65">
                  {selectedPersona === 'student'
                    ? isMy
                      ? 'ပါဝင်ပစ္စည်းနည်းနည်းနဲ့ အချိန်တိုအတွင်း အမြန်ချက်စားနိုင်အောင် ရွေးပေးထားပါတယ် — ဟင်းတစ်ခုချင်းစီကို နှိပ်ပြီး ချက်နည်းအဆင့်ဆင့် ကြည့်နိုင်ပါတယ်။'
                      : 'Fast, practical dishes with minimal ingredients — open any card to view full steps or enter guided cooking mode.'
                    : isMy
                    ? 'မိသားစု ထမင်းဝိုင်းမှာ ဖွယ်ဖွယ်ရာရာ ချက်ကျွေးနိုင်အောင် ရိုးရာလက်ရာ ၁၀ မျိုးကို စုစည်းပေးထားပါတယ်။'
                    : 'Wholesome, flavorful dishes crafted for sharing around the family table — open any dish for full step-by-step instructions.'}
                </p>
              </div>

              {/* Quick Toggle between Student & Homemaker */}
              <div className="inline-flex rounded-lg border border-[#2C2621]/15 bg-[#FFFFF0] p-1 shrink-0 self-start lg:self-center">
                {GUIDED_PERSONAS.map((persona) => {
                  const active = selectedPersona === persona.id;
                  return (
                    <button
                      key={persona.id}
                      type="button"
                      onClick={() => setSelectedPersona(persona.id)}
                      className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                        active ? 'bg-[#2C2621] text-[#FFFFF0]' : 'text-[#2C2621]/70 hover:text-[#2C2621]'
                      }`}
                    >
                      {isMy ? persona.labelMy : persona.labelEn}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {dishes.map((recipe, idx) => (
                <div key={recipe.id} className="space-y-1.5">
                  <div className="flex items-center justify-between px-1 text-[11px] font-mono text-[#2C2621]/55">
                    <span>
                      NO. {String(idx + 1).padStart(2, '0')} / 10
                    </span>
                    <span>
                      {selectedPersona === 'student'
                        ? isMy
                          ? 'လွယ်ကူ · အမြန်'
                          : 'Quick & Easy'
                        : isMy
                        ? 'ဖွယ်ဖွယ်ရာရာ'
                        : 'Family Style'}
                    </span>
                  </div>
                  <RecipeCard
                    recipe={recipe}
                    language={language}
                    onSelectRecipe={onSelectRecipe}
                    onStartCooking={onStartCooking}
                    onToggleBookmark={onToggleBookmark}
                    isBookmarked={isBookmarked(recipe)}
                  />
                </div>
              ))}
            </div>
          </section>

          {/* AI Home-Ingredients Generator Section Directly Below the 10 Dishes */}
          <section className="space-y-6 pt-8 border-t border-[#2C2621]/15">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <span className="ivory-label text-[#8A673D] flex items-center gap-1.5 mb-1">
                  <Sparkles className="w-3.5 h-3.5 text-[#E5A33B]" />
                  <span>AI KITCHEN GENERATOR · {selectedCountryMeta.nameEn.toUpperCase()} · {selectedStyleMeta.labelEn.toUpperCase()}</span>
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-[#2C2621]">
                  {isMy
                    ? 'ကိုယ့်အိမ်မှာ ရှိတဲ့ ပစ္စည်းတွေ ရိုက်ထည့်ပြီး AI နဲ့ ဟင်းချက်နည်း ထပ်ဖန်တီးမယ်'
                    : 'Generate Custom Dishes with Ingredients You Have at Home'}
                </h2>
              </div>
              <p className="text-xs text-[#2C2621]/65 max-w-md">
                {isMy
                  ? `ရွေးထားတဲ့ ${selectedCountryMeta.nameMy} (${selectedStyleMeta.labelMy} · ${selectedPersonaMeta.labelMy}) စတိုင်နဲ့ ကိုက်ညီမယ့် ဟင်းလျာတွေကို AI က ချက်ချင်းဖန်တီးပေးပါမယ်။`
                  : `Tailored to your ${selectedCountryMeta.nameEn} ${selectedStyleMeta.labelEn} selection and ${selectedPersonaMeta.labelEn.toLowerCase()} profile.`}
              </p>
            </div>

            <IngredientInputSection
              language={language}
              onGenerate={onGenerateAI}
              isLoading={isLoadingAI}
              loadingMessage={loadingMessageAI}
              syncedCountryOrigin={selectedCountryMeta.id}
              syncedCuisineType={selectedStyleMeta.generatorCuisineType}
              cookingPersona={selectedPersonaMeta.id}
              defaultServings={selectedPersonaMeta.id === 'student' ? 1 : 4}
              hideGuidedSelectors={true}
              customKicker={`AI CHEF · ${selectedCountryMeta.flag} ${selectedCountryMeta.nameEn.toUpperCase()} · ${selectedStyleMeta.labelEn.toUpperCase()} · ${selectedPersonaMeta.labelEn.toUpperCase()}`}
              customTitle={
                isMy
                  ? 'အိမ်မှာ ရှိတဲ့ ဟင်းချက်ပစ္စည်းတွေ ရိုက်ထည့်ပါ'
                  : 'Enter Ingredients from Your Kitchen'
              }
              customSubtitle={
                isMy
                  ? `${selectedCountryMeta.nameMy} ${selectedStyleMeta.labelMy} (${selectedPersonaMeta.labelMy}) အတွက် ရှိတဲ့ပစ္စည်းလေးတွေ ရိုက်ထည့်ပြီး Generate နှိပ်လိုက်ပါ`
                  : `Type or snap your kitchen ingredients to generate ${selectedCountryMeta.nameEn} ${selectedStyleMeta.labelEn.toLowerCase()} dishes.`
              }
            />

            {errorAI && (
              <div className="p-4 rounded-xl bg-rose-50 border border-rose-300 text-rose-900 text-xs sm:text-sm flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
                  <p className="leading-relaxed">{errorAI}</p>
                </div>
                <button
                  type="button"
                  onClick={onDismissErrorAI}
                  className="text-rose-800 hover:text-rose-950 text-xs font-semibold underline shrink-0 cursor-pointer"
                >
                  {isMy ? 'ပိတ်မည်' : 'Dismiss'}
                </button>
              </div>
            )}

            {aiResult && aiResult.recipes && aiResult.recipes.length > 0 && (
              <GeneratedRecipesSection
                id="guided-ai-results-anchor"
                result={aiResult}
                language={language}
                showFilters={false}
                isLoading={isLoadingAI}
                isTranslating={isTranslatingAI}
                onSelectRecipe={onSelectRecipe}
                onStartCooking={onStartCooking}
                onToggleBookmark={onToggleBookmark}
                isBookmarked={isBookmarked}
              />
            )}
          </section>
        </div>
      )}
    </div>
  );
};
