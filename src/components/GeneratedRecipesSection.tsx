import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Bookmark,
  Check,
  CheckCircle2,
  CheckSquare,
  ChefHat,
  Clock,
  Copy,
  Maximize2,
  Minus,
  Play,
  Plus,
  RefreshCw,
  Salad,
  Sparkles,
  Square,
  Users,
  Utensils,
} from 'lucide-react';
import { GenerationResult, Recipe, SupportedLanguage } from '../types';
import { getUIText } from '../utils/translations';
import {
  calculateRecipeNutrition,
  getCalorieBadgeDetails,
  isRecipeLowCalorie,
} from '../utils/calorieCalculator';
import {
  getLocaleLabel,
  getLocalizedIngredientAmount,
  getLocalizedIngredientName,
  getLocalizedRecipeCategory,
  getLocalizedRecipeChefTips,
  getLocalizedRecipeDifficulty,
  getLocalizedRecipeNutritionHighlights,
  getLocalizedRecipeSubtitle,
  getLocalizedRecipeTagline,
  getLocalizedRecipeTitle,
  getLocalizedStep,
} from '../utils/recipeLocale';
import { ChefLogo } from './ChefLogo';

interface GeneratedRecipesSectionProps {
  id?: string;
  result: GenerationResult;
  language: SupportedLanguage;
  onlyLowCalorieFilter?: boolean;
  onToggleLowCalorieFilter?: (val: boolean) => void;
  showFilters?: boolean;
  onRemix?: () => void;
  isLoading?: boolean;
  isTranslating?: boolean;
  onSelectRecipe: (recipe: Recipe) => void;
  onStartCooking: (recipe: Recipe) => void;
  onToggleBookmark: (recipe: Recipe) => void;
  isBookmarked: (recipe: Recipe) => boolean;
}

export const GeneratedRecipesSection: React.FC<GeneratedRecipesSectionProps> = ({
  id = 'recipes-result-anchor',
  result,
  language,
  onlyLowCalorieFilter = false,
  onToggleLowCalorieFilter,
  showFilters = true,
  onRemix,
  isLoading = false,
  isTranslating = false,
  onSelectRecipe,
  onStartCooking,
  onToggleBookmark,
  isBookmarked,
}) => {
  const isMy = language === 'my';

  const filteredRecipes = useMemo(() => {
    const list = result.recipes || [];
    if (onlyLowCalorieFilter) {
      const low = list.filter(isRecipeLowCalorie);
      return low.length > 0 ? low : list;
    }
    return list;
  }, [result.recipes, onlyLowCalorieFilter]);

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [checkedIngredients, setCheckedIngredients] = useState<Record<string, boolean>>({});
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [servingsByRecipe, setServingsByRecipe] = useState<Record<string, number>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    setSelectedIndex(0);
  }, [result]);

  useEffect(() => {
    if (selectedIndex >= filteredRecipes.length) {
      setSelectedIndex(0);
    }
  }, [filteredRecipes.length, selectedIndex]);

  const activeRecipe = filteredRecipes[selectedIndex] || filteredRecipes[0];

  const activeServings = activeRecipe
    ? servingsByRecipe[activeRecipe.id] ?? activeRecipe.servings ?? 2
    : 2;

  const activeNutrition = useMemo(() => {
    if (!activeRecipe) return null;
    return calculateRecipeNutrition(activeRecipe, activeServings);
  }, [activeRecipe, activeServings]);

  if (!result.recipes || result.recipes.length === 0 || !activeRecipe || !activeNutrition) {
    return null;
  }

  const calorieBadge = getCalorieBadgeDetails(activeNutrition.calorieTier, language);
  const activeTitle = getLocalizedRecipeTitle(activeRecipe, language);
  const activeSubtitle = getLocalizedRecipeSubtitle(activeRecipe, language);
  const activeTagline = getLocalizedRecipeTagline(activeRecipe, language);
  const activeCategory = getLocalizedRecipeCategory(activeRecipe, language);
  const activeDifficulty = getLocalizedRecipeDifficulty(activeRecipe, language);
  const activeChefTips = getLocalizedRecipeChefTips(activeRecipe, language);
  const activeNutritionNote = getLocalizedRecipeNutritionHighlights(activeRecipe, language);
  const totalTime = (activeRecipe.prepTimeMinutes || 0) + (activeRecipe.cookTimeMinutes || 0);
  const activeBookmarked = isBookmarked(activeRecipe);

  const completedStepsCount = (activeRecipe.steps || []).filter(
    (s) => completedSteps[`${activeRecipe.id}-${s.stepNumber}`]
  ).length;

  const toggleIngredient = (idx: number) => {
    const key = `${activeRecipe.id}-${idx}`;
    setCheckedIngredients((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleStep = (stepNumber: number) => {
    const key = `${activeRecipe.id}-${stepNumber}`;
    setCompletedSteps((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const adjustServings = (delta: number) => {
    setServingsByRecipe((prev) => {
      const current = prev[activeRecipe.id] ?? activeRecipe.servings ?? 2;
      return {
        ...prev,
        [activeRecipe.id]: Math.max(1, Math.min(12, current + delta)),
      };
    });
  };

  const handleCopyActiveRecipe = () => {
    const lines = [
      `🍳 ${activeTitle}${activeSubtitle ? ` (${activeSubtitle})` : ''}`,
      `⏱️ ${getUIText('cookTime', language)}: ${totalTime} ${getUIText('minutes', language)} | 👥 ${activeServings} ${getUIText('persons', language)} | 🔥 ${activeNutrition.caloriesPerServing} kcal`,
      '',
      `📌 ${getUIText('ingredientsTab', language)}:`,
      ...(activeRecipe.ingredients || []).map(
        (ing) =>
          `• ${getLocalizedIngredientName(ing, language)} — ${getLocalizedIngredientAmount(ing, language)}`
      ),
      '',
      `👨‍🍳 ${getUIText('stepsTab', language)}:`,
      ...(activeRecipe.steps || []).map((st) => {
        const loc = getLocalizedStep(st, language, activeRecipe);
        return `${getUIText('step', language)} ${st.stepNumber}: ${loc.title}\n${loc.instruction}${
          st.timerMinutes ? ` [${st.timerMinutes} ${getUIText('minutes', language)}]` : ''
        }${loc.tip ? `\n💡 ${getLocaleLabel('chefNoteLabel', language)}: ${loc.tip}` : ''}`;
      }),
      activeChefTips ? `\n✨ ${getUIText('chefTips', language)}: ${activeChefTips}` : '',
      '\n— Your Private Chef —',
    ].filter(Boolean);

    navigator.clipboard?.writeText(lines.join('\n'));
    setCopiedId(activeRecipe.id);
    setTimeout(() => setCopiedId(null), 2200);
  };

  return (
    <section id={id} className="space-y-6 pt-3 animate-in fade-in duration-300 scroll-mt-20">
      {/* Top Editorial Summary Header */}
      <div className="ivory-card rounded-2xl p-5 sm:p-7 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
          <div className="flex items-start gap-3.5 min-w-0">
            <ChefLogo size="lg" variant="minimal-dark" />
            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 ivory-label text-[#8A673D]">
                <span>{getLocaleLabel('aiAtelierKicker', language)}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {result.recipes.length} {getLocaleLabel('dishesLabel', language)}
                </span>
                {isTranslating && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#3F624D] normal-case tracking-normal font-sans font-medium">
                      {getLocaleLabel('translatingSteps', language)}
                    </span>
                  </>
                )}
              </div>
              <h2 className="font-serif text-xl sm:text-2xl lg:text-[1.75rem] font-bold text-[#2C2621] leading-snug">
                {getLocaleLabel('recommendedTitle', language)}
              </h2>
              {result.kitchenSummary && (
                <p className="text-xs sm:text-sm text-[#2C2621]/72 max-w-2xl leading-[1.75]">
                  {result.kitchenSummary}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3 shrink-0">
            {result.detectedIngredients && result.detectedIngredients.length > 0 && (
              <div className="bg-[#FFFFF0] px-3.5 py-2.5 rounded-xl border border-[#2C2621]/12 sm:max-w-xs">
                <span className="ivory-label block mb-0.5">
                  {getLocaleLabel('identifiedIngredients', language)}
                </span>
                <p className="text-xs text-[#2C2621]/85 font-medium leading-relaxed">
                  {result.detectedIngredients
                    .map((ing) => (isMy ? ing.nameMy : ing.nameEn || ing.nameMy))
                    .join(' · ')}
                </p>
              </div>
            )}

            {onRemix && (
              <button
                type="button"
                disabled={isLoading}
                onClick={onRemix}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#2C2621]/20 bg-white hover:bg-[#FFFFF0] disabled:opacity-50 text-xs font-semibold text-[#2C2621] transition-colors cursor-pointer min-h-[40px]"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-[#8A673D] ${isLoading ? 'animate-spin' : ''}`} />
                <span>{getLocaleLabel('remixTwist', language)}</span>
              </button>
            )}
          </div>
        </div>

        {/* Filter Bar + Dish Switcher Rail */}
        <div className="pt-4 border-t border-[#2C2621]/10 space-y-4">
          {showFilters && onToggleLowCalorieFilter && (
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
                <button
                  type="button"
                  onClick={() => onToggleLowCalorieFilter(false)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 min-h-[36px] ${
                    !onlyLowCalorieFilter
                      ? 'bg-[#2C2621] text-[#FFFFF0]'
                      : 'bg-white/70 text-[#2C2621]/75 border border-[#2C2621]/15 hover:border-[#2C2621]/30'
                  }`}
                >
                  <Utensils className="w-3.5 h-3.5" />
                  <span>{getLocaleLabel('allDishes', language)}</span>
                  <span className="font-mono text-[11px] opacity-75">({result.recipes.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleLowCalorieFilter(true)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 min-h-[36px] ${
                    onlyLowCalorieFilter
                      ? 'bg-[#3F624D] text-[#FFFFF0]'
                      : 'bg-[#3F624D]/10 text-[#3F624D] border border-[#3F624D]/25 hover:bg-[#3F624D]/15'
                  }`}
                >
                  <Salad className="w-3.5 h-3.5" />
                  <span>{getLocaleLabel('lowCalorieOnly', language)}</span>
                  <span className="font-mono text-[11px]">
                    ({result.recipes.filter(isRecipeLowCalorie).length})
                  </span>
                </button>
              </div>

              <span className="text-[11px] font-mono text-[#2C2621]/55 tabular-nums">
                {filteredRecipes.length} {getLocaleLabel('dishesLabel', language)}
              </span>
            </div>
          )}

          {/* Dish Switcher Tabs */}
          <div
            className={`grid gap-3 ${
              filteredRecipes.length === 1
                ? 'grid-cols-1 max-w-md'
                : filteredRecipes.length === 2
                ? 'grid-cols-1 sm:grid-cols-2'
                : 'grid-cols-1 md:grid-cols-3'
            }`}
          >
            {filteredRecipes.map((dish, idx) => {
              const isSelected = idx === selectedIndex;
              const dishTitle = getLocalizedRecipeTitle(dish, language);
              const dishNutrition = dish.nutrition || calculateRecipeNutrition(dish);
              const dishTotalTime = (dish.prepTimeMinutes || 0) + (dish.cookTimeMinutes || 0);
              const dishBookmarked = isBookmarked(dish);

              return (
                <div
                  key={dish.id}
                  onClick={() => setSelectedIndex(idx)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedIndex(idx);
                    }
                  }}
                  className={`rounded-xl p-4 border text-left transition-all cursor-pointer flex flex-col justify-between gap-2.5 ${
                    isSelected
                      ? 'bg-[#2C2621] text-[#FFFFF0] border-[#2C2621]'
                      : 'bg-[#FFFFF0]/85 text-[#2C2621] border-[#2C2621]/14 hover:border-[#2C2621]/35'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`font-mono text-[11px] font-semibold px-1.5 py-0.5 rounded ${
                          isSelected
                            ? 'bg-[#C19A6B]/25 text-[#E5A33B]'
                            : 'bg-[#2C2621]/8 text-[#2C2621]/70'
                        }`}
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      {dish.countryFlag && <span className="text-sm leading-none">{dish.countryFlag}</span>}
                      <span
                        className={`text-[11px] font-mono uppercase tracking-wider truncate ${
                          isSelected ? 'text-[#FFFFF0]/70' : 'text-[#2C2621]/55'
                        }`}
                      >
                        {getLocalizedRecipeCategory(dish, language)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleBookmark(dish);
                      }}
                      className={`p-1.5 rounded-md transition-colors cursor-pointer shrink-0 ${
                        dishBookmarked
                          ? isSelected
                            ? 'bg-[#C19A6B] text-[#2C2621]'
                            : 'bg-[#2C2621] text-[#C19A6B]'
                          : isSelected
                          ? 'text-[#FFFFF0]/60 hover:text-[#FFFFF0] hover:bg-white/10'
                          : 'text-[#2C2621]/45 hover:text-[#2C2621] hover:bg-[#2C2621]/5'
                      }`}
                      title={dishBookmarked ? getLocaleLabel('savedBtn', language) : getLocaleLabel('saveBtn', language)}
                    >
                      <Bookmark className="w-3.5 h-3.5 fill-current" />
                    </button>
                  </div>

                  <h3
                    className={`font-serif font-bold text-base leading-snug line-clamp-2 ${
                      isSelected ? 'text-[#FFFFF0]' : 'text-[#2C2621]'
                    }`}
                  >
                    {dishTitle}
                  </h3>

                  <div
                    className={`flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums pt-1 border-t ${
                      isSelected
                        ? 'border-white/12 text-[#FFFFF0]/75'
                        : 'border-[#2C2621]/10 text-[#2C2621]/65'
                    }`}
                  >
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-[#C19A6B]" />
                      {dishTotalTime}m
                    </span>
                    <span>{dishNutrition.caloriesPerServing} kcal</span>
                    <span className={isSelected ? 'text-[#E5A33B]' : 'text-[#3F624D] font-semibold'}>
                      {dish.pantryMatchScore}% {getLocaleLabel('matchLabel', language)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Food Conflict Alerts */}
      {result.foodConflictWarnings && result.foodConflictWarnings.length > 0 && (
        <div className="p-5 rounded-xl bg-rose-50 border border-rose-300 text-rose-950 space-y-3">
          <div className="flex items-center gap-2 text-rose-900 font-bold text-sm sm:text-base">
            <AlertCircle className="w-5 h-5 text-rose-700 shrink-0" />
            <span>{getUIText('foodConflictAlertTitle', language)}</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {result.foodConflictWarnings.map((alert, idx) => (
              <div key={idx} className="bg-white p-3.5 rounded-lg border border-rose-200 text-xs space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-rose-900">{alert.title}</span>
                  <span className="font-mono text-[10px] font-semibold uppercase text-rose-700 shrink-0">
                    {alert.severity}
                  </span>
                </div>
                <p className="text-[#2C2621]/75 text-xs leading-relaxed">{alert.description}</p>
                {alert.ingredientsInvolved?.length > 0 && (
                  <div className="pt-1 text-[10px] text-rose-800 font-semibold">
                    {alert.ingredientsInvolved.join(' · ')}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Featured Active Dish Atelier: 2-Column Editorial Split Stage */}
      <div className="ivory-card rounded-2xl overflow-hidden">
        {/* Featured Header Banner */}
        <div className="p-5 sm:p-7 border-b border-[#2C2621]/10 bg-[#FFFFF0]/70 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-[#2C2621]/65">
              {activeRecipe.countryFlag && <span>{activeRecipe.countryFlag}</span>}
              {activeCategory && <span className="font-semibold text-[#8A673D]">{activeCategory}</span>}
              {activeDifficulty && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{activeDifficulty}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span
                className={`px-2 py-0.5 rounded border font-sans normal-case tracking-normal font-semibold ${calorieBadge.bgClass} ${calorieBadge.textClass} ${calorieBadge.borderClass}`}
              >
                {calorieBadge.label}
              </span>
            </div>

            <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#2C2621] leading-tight">
              {activeTitle}
            </h3>

            {activeSubtitle && (
              <p className="text-xs sm:text-sm text-[#2C2621]/58 font-medium">{activeSubtitle}</p>
            )}

            {activeTagline && (
              <p className="text-xs sm:text-sm text-[#2C2621]/75 max-w-3xl leading-[1.7] pt-0.5">
                {activeTagline}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onSelectRecipe(activeRecipe)}
              className="px-3.5 py-2.5 rounded-xl border border-[#2C2621]/20 bg-white hover:bg-[#FFFFF0] text-xs font-semibold text-[#2C2621] inline-flex items-center gap-1.5 transition-colors cursor-pointer min-h-[42px]"
            >
              <Maximize2 className="w-3.5 h-3.5 text-[#8A673D]" />
              <span>{getUIText('viewDetails', language)}</span>
            </button>

            <button
              type="button"
              onClick={() => onStartCooking(activeRecipe)}
              className="px-5 py-2.5 rounded-xl bg-[#2C2621] hover:bg-[#3f3730] text-[#FFFFF0] text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer min-h-[42px]"
            >
              <Play className="w-3.5 h-3.5 fill-current text-[#E5A33B]" />
              <span>{getUIText('startCooking', language)}</span>
            </button>
          </div>
        </div>

        {/* Split Stage Body: Left Ingredients & Macros | Right Inline Step-by-Step Instructions */}
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#2C2621]/10">
          {/* Left Column (lg:col-span-5): Metrics + Interactive Ingredients + Chef Tips */}
          <div className="lg:col-span-5 p-5 sm:p-7 space-y-6 bg-[#FFFFF0]/45">
            {/* Compact Nutrition & Servings Grid */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="ivory-label">{getLocaleLabel('perServing', language)}</span>

                <div className="inline-flex items-center gap-1.5 bg-white px-2.5 py-1 rounded-lg border border-[#2C2621]/14">
                  <Users className="w-3.5 h-3.5 text-[#8A673D]" />
                  <span className="text-[11px] font-medium text-[#2C2621]/70">
                    {getUIText('servings', language)}:
                  </span>
                  <button
                    type="button"
                    onClick={() => adjustServings(-1)}
                    className="w-6 h-6 rounded bg-[#2C2621]/8 hover:bg-[#2C2621]/15 flex items-center justify-center text-[#2C2621] cursor-pointer"
                    aria-label="Decrease servings"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="text-xs font-mono font-bold tabular-nums min-w-[16px] text-center">
                    {activeServings}
                  </span>
                  <button
                    type="button"
                    onClick={() => adjustServings(1)}
                    className="w-6 h-6 rounded bg-[#2C2621]/8 hover:bg-[#2C2621]/15 flex items-center justify-center text-[#2C2621] cursor-pointer"
                    aria-label="Increase servings"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2 text-center">
                <div className="p-2.5 rounded-xl bg-white border border-[#2C2621]/10">
                  <span className="ivory-label !text-[9px] block">{getUIText('cookTime', language)}</span>
                  <span className="text-sm font-mono font-bold tabular-nums text-[#2C2621] block mt-0.5">
                    {totalTime}m
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-white border border-[#2C2621]/10">
                  <span className="ivory-label !text-[9px] block">kcal</span>
                  <span className="text-sm font-mono font-bold tabular-nums text-[#8A673D] block mt-0.5">
                    {activeNutrition.caloriesPerServing}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-white border border-[#2C2621]/10">
                  <span className="ivory-label !text-[9px] block">{getLocaleLabel('proteinLabel', language)}</span>
                  <span className="text-sm font-mono font-bold tabular-nums text-[#2C2621] block mt-0.5">
                    {activeNutrition.proteinGrams}g
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-white border border-[#2C2621]/10">
                  <span className="ivory-label !text-[9px] block">{getLocaleLabel('carbsLabel', language)}</span>
                  <span className="text-sm font-mono font-bold tabular-nums text-[#3F624D] block mt-0.5">
                    {activeNutrition.carbsGrams}g
                  </span>
                </div>
              </div>
            </div>

            {/* Interactive Ingredients Checklist */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-serif font-bold text-base sm:text-lg text-[#2C2621] flex items-center gap-2">
                  <ChefHat className="w-4 h-4 text-[#C19A6B] shrink-0" />
                  <span>{getUIText('ingredientsTab', language)}</span>
                </h4>
                <span className="text-[11px] text-[#2C2621]/55">
                  {getLocaleLabel('tapPrepChecklist', language)}
                </span>
              </div>

              <div className="space-y-2">
                {(activeRecipe.ingredients || []).map((ing, idx) => {
                  const isChecked = Boolean(checkedIngredients[`${activeRecipe.id}-${idx}`]);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => toggleIngredient(idx)}
                      className={`w-full p-3 rounded-xl border flex items-center justify-between gap-2.5 text-left transition-all cursor-pointer min-h-[44px] ${
                        isChecked
                          ? 'bg-[#3F624D]/8 border-[#3F624D]/30 text-[#2C2621]/45 line-through'
                          : 'bg-white border-[#2C2621]/12 hover:border-[#C19A6B] text-[#2C2621]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        {isChecked ? (
                          <CheckSquare className="w-4 h-4 text-[#3F624D] shrink-0" />
                        ) : (
                          <Square className="w-4 h-4 text-[#2C2621]/35 shrink-0" />
                        )}
                        <span className="text-xs sm:text-sm font-medium truncate">
                          {getLocalizedIngredientName(ing, language)}
                        </span>
                      </span>
                      <span className="text-xs font-mono text-[#2C2621]/65 shrink-0">
                        {getLocalizedIngredientAmount(ing, language)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Chef Secrets & Nutrition Highlights */}
            {(activeChefTips || activeNutritionNote) && (
              <div className="space-y-3 pt-2 border-t border-[#2C2621]/10">
                {activeChefTips && (
                  <div className="p-4 rounded-xl bg-white border border-[#C19A6B]/35 space-y-1">
                    <h5 className="font-bold text-xs text-[#8A673D] flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 shrink-0" />
                      <span>{getUIText('chefTips', language)}</span>
                    </h5>
                    <p className="text-xs text-[#2C2621]/78 leading-[1.7]">{activeChefTips}</p>
                  </div>
                )}

                {activeNutritionNote && (
                  <div className="p-4 rounded-xl bg-[#3F624D]/6 border border-[#3F624D]/25 space-y-1">
                    <h5 className="font-bold text-xs text-[#3F624D]">
                      {getUIText('nutritionHighlights', language)}
                    </h5>
                    <p className="text-xs text-[#2C2621]/78 leading-[1.7]">{activeNutritionNote}</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Column (lg:col-span-7): Responsive Inline Step-by-Step Instructions */}
          <div className="lg:col-span-7 p-5 sm:p-7 space-y-5 bg-white/60">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="font-serif font-bold text-lg sm:text-xl text-[#2C2621] flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#C19A6B] shrink-0" />
                  <span>{getUIText('stepsTab', language)}</span>
                </h4>
                <p className="text-[11px] sm:text-xs text-[#2C2621]/58 mt-0.5">
                  {getLocaleLabel('tapStepsDone', language)}
                </p>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-center">
                <span className="font-mono text-xs font-semibold text-[#2C2621]/70 bg-[#FFFFF0] px-2.5 py-1 rounded-lg border border-[#2C2621]/12 tabular-nums">
                  {completedStepsCount} / {activeRecipe.steps?.length || 0} {getLocaleLabel('completedLabel', language)}
                </span>
                <button
                  type="button"
                  onClick={handleCopyActiveRecipe}
                  className="px-3 py-1.5 rounded-lg border border-[#2C2621]/18 bg-white hover:bg-[#FFFFF0] text-xs font-semibold text-[#2C2621] inline-flex items-center gap-1.5 cursor-pointer min-h-[34px]"
                >
                  {copiedId === activeRecipe.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#3F624D]" />
                      <span className="text-[#3F624D]">{getUIText('copiedSuccess', language)}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-[#2C2621]/60" />
                      <span>{getUIText('copyRecipe', language)}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Step Cards */}
            <ol className="space-y-3.5">
              {(activeRecipe.steps || []).map((step) => {
                const localized = getLocalizedStep(step, language, activeRecipe);
                const isDone = Boolean(completedSteps[`${activeRecipe.id}-${step.stepNumber}`]);

                return (
                  <li key={step.stepNumber}>
                    <div
                      onClick={() => toggleStep(step.stepNumber)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          toggleStep(step.stepNumber);
                        }
                      }}
                      className={`p-4 sm:p-5 rounded-xl border transition-all cursor-pointer space-y-2.5 ${
                        isDone
                          ? 'bg-[#3F624D]/6 border-[#3F624D]/30'
                          : 'bg-[#FFFFF0] border-[#2C2621]/12 hover:border-[#C19A6B]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <span
                            className={`w-7 h-7 rounded-lg font-mono font-bold text-xs flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                              isDone
                                ? 'bg-[#3F624D] text-[#FFFFF0]'
                                : 'bg-[#2C2621] text-[#E5A33B]'
                            }`}
                          >
                            {isDone ? (
                              <CheckCircle2 className="w-4 h-4" />
                            ) : (
                              String(step.stepNumber).padStart(2, '0')
                            )}
                          </span>

                          <div className="min-w-0">
                            <span className="ivory-label !text-[10px] block">
                              {getUIText('step', language)} {step.stepNumber}
                            </span>
                            <h5
                              className={`font-serif font-bold text-sm sm:text-base leading-snug ${
                                isDone ? 'text-[#2C2621]/55 line-through' : 'text-[#2C2621]'
                              }`}
                            >
                              {localized.title}
                            </h5>
                          </div>
                        </div>

                        {step.timerMinutes && step.timerMinutes > 0 && (
                          <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[#8A673D] shrink-0 pt-0.5 tabular-nums">
                            <Clock className="w-3.5 h-3.5 shrink-0" />
                            <span>
                              {step.timerMinutes} {getUIText('minutes', language)}
                            </span>
                          </span>
                        )}
                      </div>

                      <p
                        className={`text-xs sm:text-sm sm:pl-10 leading-[1.78] ${
                          isDone ? 'text-[#2C2621]/50' : 'text-[#2C2621]/82'
                        }`}
                      >
                        {localized.instruction}
                      </p>

                      {localized.tip && (
                        <div className="sm:ml-10 p-3 rounded-lg bg-white/90 border border-[#C19A6B]/30 text-xs text-[#8A673D] leading-[1.65]">
                          <strong className="font-semibold">
                            {getLocaleLabel('chefNoteLabel', language)}:
                          </strong>{' '}
                          {localized.tip}
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>

            {/* Footer Stage Actions */}
            <div className="pt-3 border-t border-[#2C2621]/10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
              <button
                type="button"
                onClick={() => onToggleBookmark(activeRecipe)}
                className={`px-4 py-2.5 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer min-h-[44px] ${
                  activeBookmarked
                    ? 'bg-[#C19A6B]/20 border-[#C19A6B] text-[#2C2621]'
                    : 'bg-white border-[#2C2621]/20 text-[#2C2621] hover:bg-[#FFFFF0]'
                }`}
              >
                <Bookmark className={`w-4 h-4 ${activeBookmarked ? 'fill-current text-[#8A673D]' : ''}`} />
                <span>
                  {activeBookmarked
                    ? getLocaleLabel('savedBtn', language)
                    : getLocaleLabel('saveBtn', language)}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onStartCooking(activeRecipe)}
                className="px-6 py-3 rounded-xl bg-[#2C2621] hover:bg-[#3f3730] text-[#FFFFF0] font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer min-h-[44px]"
              >
                <Play className="w-4 h-4 fill-current text-[#E5A33B] shrink-0" />
                <span>{getUIText('startCooking', language)}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
