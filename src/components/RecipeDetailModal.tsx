import React, { useState, useMemo } from 'react';
import {
  X,
  Clock,
  Users,
  Flame,
  ChefHat,
  Bookmark,
  CheckSquare,
  Square,
  Play,
  Copy,
  Check,
  Sparkles,
  Info,
  ShieldAlert,
  Minus,
  Plus,
  Activity,
  Scale,
} from 'lucide-react';
import { Recipe, SupportedLanguage } from '../types';
import { getUIText } from '../utils/translations';
import { calculateRecipeNutrition, getCalorieBadgeDetails } from '../utils/calorieCalculator';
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

interface RecipeDetailModalProps {
  recipe: Recipe | null;
  language: SupportedLanguage;
  onClose: () => void;
  onStartCooking: (recipe: Recipe) => void;
  onToggleBookmark: (recipe: Recipe) => void;
  isBookmarked: boolean;
}

export const RecipeDetailModal: React.FC<RecipeDetailModalProps> = ({
  recipe,
  language,
  onClose,
  onStartCooking,
  onToggleBookmark,
  isBookmarked,
}) => {
  if (!recipe) return null;

  const isMy = language === 'my';
  const [checkedIngredients, setCheckedIngredients] = useState<Record<number, boolean>>({});
  const [copied, setCopied] = useState(false);
  const [servingsCount, setServingsCount] = useState<number>(recipe.servings || 2);
  const [showIngredientCalories, setShowIngredientCalories] = useState(false);

  const currentNutrition = useMemo(() => {
    return calculateRecipeNutrition(recipe, servingsCount);
  }, [recipe, servingsCount]);

  const calorieBadge = getCalorieBadgeDetails(currentNutrition.calorieTier, language);

  const displayTitle = getLocalizedRecipeTitle(recipe, language);
  const displaySubtitle = getLocalizedRecipeSubtitle(recipe, language);
  const displayTagline = getLocalizedRecipeTagline(recipe, language);
  const displayCategory = getLocalizedRecipeCategory(recipe, language);
  const displayDifficulty = getLocalizedRecipeDifficulty(recipe, language);
  const displayChefTips = getLocalizedRecipeChefTips(recipe, language);
  const displayNutritionNote = getLocalizedRecipeNutritionHighlights(recipe, language);

  const toggleCheck = (idx: number) => {
    setCheckedIngredients((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const handleCopyRecipe = () => {
    const textLines = [
      `🍳 ${displayTitle}${displaySubtitle ? ` (${displaySubtitle})` : ''}`,
      `⏱️ ${getUIText('cookTime', language)}: ${recipe.cookTimeMinutes} ${getUIText('minutes', language)} | ${getUIText('prepTime', language)}: ${recipe.prepTimeMinutes} ${getUIText('minutes', language)}`,
      `👥 ${getUIText('servings', language)}: ${servingsCount} ${getUIText('persons', language)}`,
      '',
      `📌 ${getUIText('ingredientsTab', language)}:`,
      ...recipe.ingredients.map(
        (ing) =>
          `• ${getLocalizedIngredientName(ing, language)} - ${getLocalizedIngredientAmount(ing, language)}${
            ing.note ? ` (${isMy ? ing.note : ing.noteEn || ing.note})` : ''
          }`
      ),
      '',
      `👨‍🍳 ${getUIText('stepsTab', language)}:`,
      ...recipe.steps.map((st) => {
        const loc = getLocalizedStep(st, language, recipe);
        return `${getUIText('step', language)} ${st.stepNumber}: ${loc.title}\n${loc.instruction}${
          st.timerMinutes ? ` [${st.timerMinutes} ${getUIText('minutes', language)}]` : ''
        }${loc.tip ? `\n💡 ${getLocaleLabel('chefNoteLabel', language)}: ${loc.tip}` : ''}`;
      }),
      '',
      displayChefTips ? `💡 ${getUIText('chefTips', language)}: ${displayChefTips}` : '',
      `\n— Your Private Chef —`,
    ];

    navigator.clipboard.writeText(textLines.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const totalTime = (recipe.prepTimeMinutes || 0) + (recipe.cookTimeMinutes || 0);
  const foodConflicts = recipe.foodConflictWarnings || [];

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-[#2C2621]/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 md:p-6 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-[#FFFFF0] rounded-t-2xl sm:rounded-xl max-w-3xl w-full h-[92dvh] sm:h-auto sm:max-h-[88vh] overflow-hidden shadow-2xl flex flex-col border border-[#2C2621]/15 animate-in slide-in-from-bottom-4 sm:slide-in-from-bottom-0 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="bg-[#2C2621] text-[#FFFFF0] p-5 sm:p-7 relative shrink-0 border-b border-[#C19A6B]/30">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-lg bg-white/10 hover:bg-white/20 text-[#FFFFF0] transition-colors cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
            title={getUIText('close', language)}
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex flex-wrap items-center gap-2 mb-2.5 pr-12 text-[11px] font-mono uppercase tracking-wider text-[#C19A6B]">
            {recipe.countryFlag && (
              <span>
                {recipe.countryFlag} {isMy ? recipe.countryName : recipe.countryNameEn || recipe.countryName}
              </span>
            )}
            {recipe.countryFlag && <span aria-hidden="true">·</span>}
            <span>{displayCategory}</span>
            {displayDifficulty && (
              <>
                <span aria-hidden="true">·</span>
                <span>{displayDifficulty}</span>
              </>
            )}
            {recipe.pantryMatchScore && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-300">
                  {recipe.pantryMatchScore}% {getLocaleLabel('matchLabel', language)}
                </span>
              </>
            )}
          </div>

          <h2 className="font-serif text-xl sm:text-2xl font-bold tracking-tight leading-snug pr-8 text-[#FFFFF0]">
            {displayTitle}
          </h2>
          {displaySubtitle && (
            <p className="text-xs sm:text-sm text-[#FFFFF0]/65 font-medium mt-0.5">{displaySubtitle}</p>
          )}

          {displayTagline && (
            <p className="text-xs sm:text-sm text-[#FFFFF0]/80 mt-2 leading-relaxed line-clamp-2">
              {displayTagline}
            </p>
          )}

          {/* Quick Metrics */}
          <div className="mt-4 pt-3.5 border-t border-white/15 flex flex-wrap items-center gap-4 text-xs font-mono">
            <div className="flex items-center gap-1.5 text-[#FFFFF0]/90">
              <Clock className="w-4 h-4 text-[#C19A6B] shrink-0" />
              <span>
                {totalTime} {getUIText('minutes', language)}
              </span>
            </div>

            <div className="flex items-center gap-1.5 bg-white/10 px-2.5 py-1 rounded-md">
              <Users className="w-3.5 h-3.5 text-[#C19A6B] shrink-0" />
              <span>{servingsCount} {getUIText('persons', language)}</span>
              <div className="flex items-center gap-1 ml-1">
                <button
                  type="button"
                  onClick={() => setServingsCount((prev) => Math.max(1, prev - 1))}
                  className="w-5 h-5 rounded bg-white/15 hover:bg-white/25 flex items-center justify-center text-[#FFFFF0] cursor-pointer"
                  title="Decrease servings"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => setServingsCount((prev) => Math.min(12, prev + 1))}
                  className="w-5 h-5 rounded bg-white/15 hover:bg-white/25 flex items-center justify-center text-[#FFFFF0] cursor-pointer"
                  title="Increase servings"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-[#C19A6B] font-semibold">
              <Flame className="w-4 h-4 shrink-0" />
              <span>{currentNutrition.caloriesPerServing} kcal / {isMy ? 'ပွဲ' : 'serving'}</span>
            </div>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-5 sm:p-7 overflow-y-auto space-y-6 flex-1 text-[#2C2621]">
          {/* Food Clash Warning */}
          {foodConflicts.length > 0 && (
            <div className="p-4 rounded-lg bg-rose-50 border border-rose-300 text-rose-950 space-y-2">
              <div className="flex items-center gap-2 text-rose-900 font-bold text-sm">
                <ShieldAlert className="w-4 h-4 text-rose-700 shrink-0" />
                <span>{getUIText('foodConflictAlertTitle', language)}</span>
              </div>
              {foodConflicts.map((alert, idx) => (
                <div key={idx} className="bg-white p-3 rounded-md border border-rose-200 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-rose-900">{alert.title}</span>
                    <span className="font-mono text-[10px] font-semibold uppercase text-rose-700">
                      {alert.severity} risk
                    </span>
                  </div>
                  <p className="text-[#2C2621]/75 leading-relaxed text-[11px]">{alert.description}</p>
                </div>
              ))}
            </div>
          )}

          {/* Calorie & Nutrition Card */}
          <div className={`p-5 rounded-xl border space-y-4 ${
            currentNutrition.calorieTier === 'low'
              ? 'bg-[#3F624D]/5 border-[#3F624D]/25'
              : 'bg-white/70 border-[#2C2621]/12'
          }`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#2C2621]/10 pb-3">
              <div className="flex items-center gap-2.5">
                <Activity className={`w-5 h-5 ${currentNutrition.calorieTier === 'low' ? 'text-[#3F624D]' : 'text-[#C19A6B]'}`} />
                <div>
                  <h3 className="font-bold text-base text-[#2C2621]">
                    {isMy ? 'ကယ်လိုရီနှင့် အာဟာရဓာတ် တွက်ချက်မှု' : 'Calorie & Nutrition Breakdown'}
                  </h3>
                  <p className="text-[11px] text-[#2C2621]/60">
                    {isMy ? 'လူဦးရေအလိုက် တိကျစွာ တွက်ချက်ထားသော ကယ်လိုရီ' : 'Calculated calorie & nutrition metrics'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-center">
                <span className={`text-xs font-semibold px-2.5 py-0.5 rounded border ${calorieBadge.bgClass} ${calorieBadge.textClass} ${calorieBadge.borderClass}`}>
                  {calorieBadge.label}
                </span>

                <div className="flex items-center gap-1.5 bg-[#FFFFF0] px-2.5 py-1 rounded-md border border-[#2C2621]/15">
                  <span className="text-[11px] text-[#2C2621]/60 font-medium">{isMy ? 'လူ' : 'Servings'}:</span>
                  <button
                    type="button"
                    onClick={() => setServingsCount((prev) => Math.max(1, prev - 1))}
                    className="w-5 h-5 rounded bg-[#2C2621]/8 hover:bg-[#2C2621]/15 flex items-center justify-center text-[#2C2621] cursor-pointer"
                    title="Decrease servings"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="text-xs font-mono font-bold text-[#2C2621] min-w-[14px] text-center">{servingsCount}</span>
                  <button
                    type="button"
                    onClick={() => setServingsCount((prev) => Math.min(12, prev + 1))}
                    className="w-5 h-5 rounded bg-[#2C2621]/8 hover:bg-[#2C2621]/15 flex items-center justify-center text-[#2C2621] cursor-pointer"
                    title="Increase servings"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
              <div className="p-3 rounded-lg bg-[#FFFFF0] border border-[#2C2621]/10">
                <span className="ivory-label !text-[9px] block">{isMy ? '၁ ဦးစာ ကယ်လိုရီ' : 'Per Serving'}</span>
                <span className="text-lg font-mono font-bold text-[#8A673D] block mt-0.5 tabular-nums">
                  {currentNutrition.caloriesPerServing} <span className="text-xs font-normal text-[#2C2621]/55">kcal</span>
                </span>
              </div>

              <div className="p-3 rounded-lg bg-[#FFFFF0] border border-[#2C2621]/10">
                <span className="ivory-label !text-[9px] block">{isMy ? `${servingsCount} ဦးစာ စုစုပေါင်း` : `Total (${servingsCount})`}</span>
                <span className="text-lg font-mono font-bold text-[#2C2621] block mt-0.5 tabular-nums">
                  {currentNutrition.totalCalories} <span className="text-xs font-normal text-[#2C2621]/55">kcal</span>
                </span>
              </div>

              <div className="p-3 rounded-lg bg-[#FFFFF0] border border-[#2C2621]/10">
                <span className="ivory-label !text-[9px] block">{isMy ? 'ပရိုတင်း' : 'Protein'}</span>
                <span className="text-base font-mono font-bold text-[#2C2621] block mt-1 tabular-nums">
                  ~{currentNutrition.proteinGrams}g
                </span>
              </div>

              <div className="p-3 rounded-lg bg-[#FFFFF0] border border-[#2C2621]/10">
                <span className="ivory-label !text-[9px] block">{isMy ? 'ကာဗိုဟိုက်ဒရိတ်' : 'Carbs'}</span>
                <span className="text-base font-mono font-bold text-[#3F624D] block mt-1 tabular-nums">
                  ~{currentNutrition.carbsGrams}g
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1">
              <div className="flex items-center gap-1.5 text-[#2C2621]/70">
                <Scale className="w-3.5 h-3.5 text-[#C19A6B]" />
                <span>
                  {currentNutrition.calorieTier === 'low'
                    ? (isMy ? 'အဆီနည်း၊ အစာကြေလွယ်ပြီး ဝိတ်ထိန်းရန် သင့်တော်သည်' : 'Low fat, balanced for weight management')
                    : (isMy ? 'ခွန်အားနှင့် အာဟာရပြည့်ဝစေသော ဟင်းလျာ' : 'Energy-dense and nourishing daily meal')}
                </span>
              </div>

              {currentNutrition.ingredientBreakdown && currentNutrition.ingredientBreakdown.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowIngredientCalories(!showIngredientCalories)}
                  className="text-xs font-semibold text-[#8A673D] hover:text-[#2C2621] underline cursor-pointer"
                >
                  {showIngredientCalories
                    ? (isMy ? 'အသေးစိတ် ဝှက်မည် ▲' : 'Hide breakdown ▲')
                    : (isMy ? 'ပစ္စည်းအလိုက် ကယ်လိုရီ ကြည့်မည် ▼' : 'Ingredient kcal ▼')}
                </button>
              )}
            </div>

            {showIngredientCalories && currentNutrition.ingredientBreakdown && (
              <div className="p-3 rounded-lg bg-[#FFFFF0] border border-[#2C2621]/12 space-y-2 animate-in fade-in duration-150">
                <span className="ivory-label block">
                  {isMy ? 'ပစ္စည်းတစ်ခုချင်းစီ၏ ခန့်မှန်း ကယ်လိုရီ' : 'Ingredient Calorie Breakdown'}
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {currentNutrition.ingredientBreakdown.map((item, i) => (
                    <div key={i} className="text-xs flex items-center justify-between p-2 rounded bg-white/80 border border-[#2C2621]/8">
                      <span className="text-[#2C2621] font-medium truncate">{item.item}</span>
                      <span className="font-mono text-[#8A673D] font-semibold shrink-0 ml-2">~{item.calories} kcal</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Ingredients Checklist */}
          <div className="bg-white/70 rounded-xl p-5 border border-[#2C2621]/12">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-3.5">
              <h3 className="font-bold text-base text-[#2C2621] flex items-center gap-2">
                <ChefHat className="w-4 h-4 text-[#C19A6B] shrink-0" />
                <span>{getUIText('ingredientsTab', language)}</span>
              </h3>
              <span className="text-[11px] text-[#2C2621]/55">
                {isMy ? 'ပြင်ဆင်ပြီးပါက အမှန်ခြစ်ပါ' : 'Tap to check off as you prep'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {recipe.ingredients.map((ing, idx) => {
                const isChecked = Boolean(checkedIngredients[idx]);
                return (
                  <div
                    key={idx}
                    onClick={() => toggleCheck(idx)}
                    className={`p-2.5 rounded-lg border flex items-center justify-between gap-2 cursor-pointer transition-all min-h-[42px] ${
                      isChecked
                        ? 'bg-[#3F624D]/8 border-[#3F624D]/30 text-[#2C2621]/45 line-through'
                        : 'bg-[#FFFFF0]/80 border-[#2C2621]/12 hover:border-[#C19A6B] text-[#2C2621]'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      {isChecked ? (
                        <CheckSquare className="w-4 h-4 text-[#3F624D] shrink-0" />
                      ) : (
                        <Square className="w-4 h-4 text-[#2C2621]/35 shrink-0" />
                      )}
                      <span className="text-xs sm:text-sm font-medium truncate">
                        {getLocalizedIngredientName(ing, language)}
                      </span>
                    </div>
                    <div className="text-xs text-[#2C2621]/65 shrink-0 font-mono">
                      {getLocalizedIngredientAmount(ing, language)}
                    </div>
                  </div>
                );
              })}
            </div>

            {recipe.missingOrOptionalIngredients && recipe.missingOrOptionalIngredients.length > 0 && (
              <div className="mt-3.5 p-3 rounded-lg bg-[#FFFFF0] border border-[#2C2621]/10 text-xs text-[#2C2621]/80 flex items-start gap-2">
                <Info className="w-4 h-4 text-[#C19A6B] shrink-0 mt-0.5" />
                <span>
                  {getLocaleLabel('optionalAdditions', language)}:{' '}
                  <strong>
                    {(isMy
                      ? recipe.missingOrOptionalIngredients
                      : recipe.missingOrOptionalIngredientsEn || recipe.missingOrOptionalIngredients
                    ).join(isMy ? '၊ ' : ', ')}
                  </strong>
                </span>
              </div>
            )}
          </div>

          {/* Step-by-Step Instructions */}
          <div>
            <h3 className="font-serif font-bold text-base sm:text-lg text-[#2C2621] mb-3.5 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#C19A6B] shrink-0" />
              <span>{getUIText('stepsTab', language)}</span>
            </h3>

            <div className="space-y-3">
              {recipe.steps.map((step) => {
                const localizedStep = getLocalizedStep(step, language, recipe);
                return (
                  <div
                    key={step.stepNumber}
                    className="p-4 rounded-xl bg-white/80 border border-[#2C2621]/12 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <span className="w-6 h-6 rounded-md bg-[#2C2621] text-[#C19A6B] font-mono font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                          {step.stepNumber}
                        </span>
                        <h4 className="font-serif font-bold text-[#2C2621] text-sm sm:text-base leading-snug">
                          {localizedStep.title}
                        </h4>
                      </div>

                      {step.timerMinutes && (
                        <span className="text-xs font-mono px-2 py-0.5 rounded bg-[#C19A6B]/15 text-[#2C2621] font-semibold flex items-center gap-1 shrink-0 tabular-nums">
                          <Clock className="w-3 h-3 text-[#8A673D] shrink-0" />
                          <span>
                            {step.timerMinutes} {getUIText('minutes', language)}
                          </span>
                        </span>
                      )}
                    </div>

                    <p className="text-[#2C2621]/82 text-xs sm:text-sm sm:pl-8.5 leading-[1.75]">
                      {localizedStep.instruction}
                    </p>

                    {localizedStep.tip && (
                      <div className="sm:ml-8.5 text-xs text-[#8A673D] bg-[#FFFFF0] p-2.5 rounded-lg border border-[#C19A6B]/30 leading-relaxed">
                        <strong>{getLocaleLabel('chefNoteLabel', language)}:</strong> {localizedStep.tip}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Chef Secrets & Nutrition */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {displayChefTips && (
              <div className="p-4 rounded-xl bg-[#FFFFF0] border border-[#C19A6B]/35">
                <h4 className="font-bold text-[#2C2621] text-xs sm:text-sm mb-1.5 flex items-center gap-1.5">
                  <ChefHat className="w-4 h-4 text-[#C19A6B] shrink-0" />
                  <span>{getUIText('chefTips', language)}</span>
                </h4>
                <p className="text-xs text-[#2C2621]/75 leading-[1.7]">{displayChefTips}</p>
              </div>
            )}

            {displayNutritionNote && (
              <div className="p-4 rounded-xl bg-[#3F624D]/6 border border-[#3F624D]/25">
                <h4 className="font-bold text-[#3F624D] text-xs sm:text-sm mb-1.5 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#3F624D] shrink-0" />
                  <span>{getUIText('nutritionHighlights', language)}</span>
                </h4>
                <p className="text-xs text-[#2C2621]/75 leading-[1.7]">{displayNutritionNote}</p>
              </div>
            )}
          </div>
        </div>

        {/* Modal Bottom Sticky Controls */}
        <div className="p-4 bg-[#FFFFF0] border-t border-[#2C2621]/10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 shrink-0 pb-safe">
          <div className="flex items-center gap-2 order-2 sm:order-1">
            <button
              type="button"
              onClick={handleCopyRecipe}
              className="flex-1 sm:flex-initial py-2.5 px-3.5 rounded-lg border border-[#2C2621]/20 bg-white hover:bg-[#2C2621]/5 text-[#2C2621] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer min-h-[42px]"
              title={getUIText('copyRecipe', language)}
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-[#3F624D] shrink-0" />
                  <span className="text-[#3F624D]">{getUIText('copiedSuccess', language)}</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-[#2C2621]/60 shrink-0" />
                  <span>{getUIText('copyRecipe', language)}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onToggleBookmark(recipe)}
              className={`flex-1 sm:flex-initial py-2.5 px-3.5 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer min-h-[42px] ${
                isBookmarked
                  ? 'bg-[#C19A6B]/20 border-[#C19A6B] text-[#2C2621]'
                  : 'bg-white border-[#2C2621]/20 text-[#2C2621] hover:bg-[#2C2621]/5'
              }`}
            >
              <Bookmark className={`w-4 h-4 shrink-0 ${isBookmarked ? 'fill-current text-[#8A673D]' : ''}`} />
              <span>{isBookmarked ? (isMy ? 'သိမ်းပြီး' : 'Saved') : (isMy ? 'သိမ်းမည်' : 'Save')}</span>
            </button>
          </div>

          <div className="order-1 sm:order-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onStartCooking(recipe);
              }}
              className="w-full sm:w-auto py-3 px-6 rounded-lg bg-[#2C2621] hover:bg-[#3f3730] text-[#FFFFF0] font-semibold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer min-h-[44px]"
            >
              <Play className="w-4 h-4 fill-current text-[#C19A6B] shrink-0" />
              <span>{getUIText('startCooking', language)}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
