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
  Heart,
  Scale,
} from 'lucide-react';
import { Recipe, SupportedLanguage } from '../types';
import { getUIText } from '../utils/translations';
import { calculateRecipeNutrition, getCalorieBadgeDetails } from '../utils/calorieCalculator';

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

  // Recalculate nutrition dynamically based on target servings
  const currentNutrition = useMemo(() => {
    return calculateRecipeNutrition(recipe, servingsCount);
  }, [recipe, servingsCount]);

  const calorieBadge = getCalorieBadgeDetails(currentNutrition.calorieTier, language);

  const toggleCheck = (idx: number) => {
    setCheckedIngredients((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const handleCopyRecipe = () => {
    const textLines = [
      `🍳 ${recipe.titleMy} (${recipe.titleEn || recipe.titleNative || ''})`,
      `⏱️ ${getUIText('cookTime', language)}: ${recipe.cookTimeMinutes} ${getUIText('minutes', language)} | ${getUIText('prepTime', language)}: ${recipe.prepTimeMinutes} ${getUIText('minutes', language)}`,
      `👥 ${getUIText('servings', language)}: ${recipe.servings} ${getUIText('persons', language)}`,
      '',
      `📌 ${getUIText('ingredientsTab', language)}:`,
      ...recipe.ingredients.map(
        (ing) => `• ${isMy ? ing.itemMy : ing.itemEn || ing.itemMy} - ${ing.amount}${ing.note ? ` (${ing.note})` : ''}`
      ),
      '',
      `👨‍🍳 ${getUIText('stepsTab', language)}:`,
      ...recipe.steps.map(
        (st) =>
          `${getUIText('step', language)} ${st.stepNumber}: ${st.title}\n${st.instruction}${
            st.timerMinutes ? ` [${st.timerMinutes} ${getUIText('minutes', language)}]` : ''
          }`
      ),
      '',
      recipe.chefTips ? `💡 ${getUIText('chefTips', language)}: ${recipe.chefTips}` : '',
      `\n- ${getUIText('appTitle', language)} -`,
    ];

    navigator.clipboard.writeText(textLines.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const totalTime = (recipe.prepTimeMinutes || 0) + (recipe.cookTimeMinutes || 0);
  const foodConflicts = recipe.foodConflictWarnings || [];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-900/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 md:p-6 animate-in fade-in duration-200">
      <div
        className="bg-white rounded-t-3xl sm:rounded-3xl max-w-3xl w-full h-[92dvh] sm:h-auto sm:max-h-[88vh] overflow-hidden shadow-2xl flex flex-col border border-amber-300 animate-in slide-in-from-bottom-4 sm:slide-in-from-bottom-0 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 text-white p-4 sm:p-6 relative shrink-0">
          <button
            onClick={onClose}
            className="absolute top-3 right-3 sm:top-4 sm:right-4 p-2 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
            title={getUIText('close', language)}
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mb-2 pr-12">
            {recipe.countryFlag && (
              <span className="text-sm px-2 py-0.5 rounded-full bg-white/20 backdrop-blur-xs font-bold">
                {recipe.countryFlag} {recipe.countryName}
              </span>
            )}
            <span className="text-[11px] sm:text-xs font-bold px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-xs">
              {recipe.category}
            </span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-white/20">
              {recipe.difficulty}
            </span>
            {recipe.pantryMatchScore && (
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-500/90 text-white">
                {recipe.pantryMatchScore}% Match
              </span>
            )}
          </div>

          <h2 className="text-lg sm:text-2xl font-black tracking-tight leading-snug pr-8">
            {isMy ? recipe.titleMy : recipe.titleEn || recipe.titleNative || recipe.titleMy}
          </h2>
          {(recipe.titleEn || recipe.titleNative) && (
            <p className="text-xs sm:text-sm text-amber-100 font-medium">
              {isMy ? recipe.titleEn : recipe.titleMy} {recipe.titleNative && `• ${recipe.titleNative}`}
            </p>
          )}

          {recipe.tagline && (
            <p className="text-xs sm:text-sm text-amber-100/95 mt-1.5 leading-relaxed line-clamp-2">
              {recipe.tagline}
            </p>
          )}

          {/* Quick Metrics */}
          <div className="mt-3 pt-2.5 border-t border-white/20 flex flex-wrap items-center gap-3 sm:gap-4 text-xs font-semibold">
            <div className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-amber-200 shrink-0" />
              <span>
                {getUIText('cookTime', language)}: {totalTime} {getUIText('minutes', language)}
              </span>
            </div>

            <div className="flex items-center gap-1.5 bg-white/15 px-2.5 py-1 rounded-xl">
              <Users className="w-4 h-4 text-amber-200 shrink-0" />
              <span>{servingsCount} {getUIText('persons', language)}</span>
              <div className="flex items-center gap-1 ml-1">
                <button
                  type="button"
                  onClick={() => setServingsCount((prev) => Math.max(1, prev - 1))}
                  className="w-5 h-5 rounded-full bg-white/25 hover:bg-white/40 flex items-center justify-center text-white cursor-pointer active:scale-90"
                  title="Decrease servings"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => setServingsCount((prev) => Math.min(12, prev + 1))}
                  className="w-5 h-5 rounded-full bg-white/25 hover:bg-white/40 flex items-center justify-center text-white cursor-pointer active:scale-90"
                  title="Increase servings"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-1.5 bg-white/20 px-2.5 py-1 rounded-xl">
              <Flame className="w-4 h-4 text-amber-200 shrink-0" />
              <span className="font-bold">{currentNutrition.caloriesPerServing} kcal / ပွဲ</span>
            </div>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 sm:space-y-6 flex-1 text-stone-800">
          {/* Prominent Food Clash / Allergy Warning if present */}
          {foodConflicts.length > 0 && (
            <div className="p-4 rounded-2xl bg-rose-50 border-2 border-rose-300 text-rose-950 space-y-2.5">
              <div className="flex items-center gap-2 text-rose-800 font-bold text-sm">
                <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0" />
                <span>{getUIText('foodConflictAlertTitle', language)}</span>
              </div>
              {foodConflicts.map((alert, idx) => (
                <div key={idx} className="bg-white/95 p-3 rounded-xl border border-rose-200 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-rose-900">{alert.title}</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-rose-100 text-rose-800">
                      {alert.severity} Risk
                    </span>
                  </div>
                  <p className="text-stone-700 leading-relaxed text-[11px]">{alert.description}</p>
                </div>
              ))}
            </div>
          )}

          {/* Calorie & Nutrition Calculator Card */}
          <div className={`p-4 sm:p-5 rounded-2xl sm:rounded-3xl border shadow-xs space-y-3.5 ${
            currentNutrition.calorieTier === 'low'
              ? 'bg-gradient-to-br from-emerald-50/80 via-white to-amber-50/40 border-emerald-300'
              : 'bg-gradient-to-br from-amber-50/70 via-white to-orange-50/40 border-amber-300'
          }`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-200/80 pb-3">
              <div className="flex items-center gap-2.5">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  currentNutrition.calorieTier === 'low' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                }`}>
                  <Activity className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-sm sm:text-base text-stone-900 flex items-center gap-2">
                    <span>{isMy ? 'ကယ်လိုရီနှင့် အာဟာရဓာတ် တွက်ချက်မှု' : 'Calorie & Nutrition Breakdown'}</span>
                  </h3>
                  <p className="text-[11px] text-stone-500">
                    {isMy ? 'လူဦးရေအလိုက် တိကျစွာ တွက်ချက်ထားသော ကယ်လိုရီ' : 'Real-time calculated calorie & nutrition metrics'}
                  </p>
                </div>
              </div>

              {/* Status Badge & Servings adjuster */}
              <div className="flex items-center gap-2 self-start sm:self-center">
                <span className={`text-xs font-black px-2.5 py-1 rounded-full border flex items-center gap-1 ${calorieBadge.bgClass} ${calorieBadge.textClass} ${calorieBadge.borderClass}`}>
                  <span>{calorieBadge.icon}</span>
                  <span>{calorieBadge.label}</span>
                </span>

                <div className="flex items-center gap-1.5 bg-white px-2.5 py-1 rounded-xl border border-stone-200 shadow-xs">
                  <span className="text-[11px] text-stone-500 font-semibold">{isMy ? 'လူ' : 'Servings'}:</span>
                  <button
                    type="button"
                    onClick={() => setServingsCount((prev) => Math.max(1, prev - 1))}
                    className="w-5 h-5 rounded-md bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-stone-700 cursor-pointer active:scale-90"
                    title="Decrease servings"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="text-xs font-black text-stone-900 min-w-[14px] text-center">{servingsCount}</span>
                  <button
                    type="button"
                    onClick={() => setServingsCount((prev) => Math.min(12, prev + 1))}
                    className="w-5 h-5 rounded-md bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-stone-700 cursor-pointer active:scale-90"
                    title="Increase servings"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>

            {/* Calories Big Numbers */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
              <div className="p-2.5 rounded-xl bg-white border border-stone-200/90 shadow-2xs">
                <span className="text-[10px] text-stone-500 font-semibold block">
                  {isMy ? '၁ ဦးစာ ကယ်လိုရီ' : 'Per Serving'}
                </span>
                <span className="text-lg sm:text-xl font-black text-amber-600 block mt-0.5">
                  {currentNutrition.caloriesPerServing} <span className="text-xs font-bold text-stone-500">kcal</span>
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-white border border-stone-200/90 shadow-2xs">
                <span className="text-[10px] text-stone-500 font-semibold block">
                  {isMy ? `${servingsCount} ဦးစာ စုစုပေါင်း` : `Total (${servingsCount} Servings)`}
                </span>
                <span className="text-lg sm:text-xl font-black text-stone-900 block mt-0.5">
                  {currentNutrition.totalCalories} <span className="text-xs font-bold text-stone-500">kcal</span>
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-white border border-stone-200/90 shadow-2xs">
                <span className="text-[10px] text-stone-500 font-semibold block">
                  {isMy ? 'ပရိုတင်း (Protein)' : 'Protein'}
                </span>
                <span className="text-sm sm:text-base font-bold text-blue-700 block mt-1">
                  ~{currentNutrition.proteinGrams}g
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-white border border-stone-200/90 shadow-2xs">
                <span className="text-[10px] text-stone-500 font-semibold block">
                  {isMy ? 'ကာဗိုဟိုက်ဒရိတ် (Carbs)' : 'Carbs'}
                </span>
                <span className="text-sm sm:text-base font-bold text-emerald-700 block mt-1">
                  ~{currentNutrition.carbsGrams}g
                </span>
              </div>
            </div>

            {/* Macro Visual Pills */}
            <div className="p-2.5 rounded-xl bg-white/80 border border-stone-200/80 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1.5 text-stone-600">
                <Scale className="w-3.5 h-3.5 text-stone-500" />
                <span className="font-bold">{isMy ? 'အာဟာရ မျှတမှု:' : 'Nutritional Balance:'}</span>
                <span className="text-[11px] text-stone-500">
                  {currentNutrition.calorieTier === 'low'
                    ? (isMy ? 'အဆီနည်း၊ အစာကြေလွယ်ပြီး ဝိတ်ထိန်းရန် အလွန်သင့်တော်သည်' : 'Low fat, easily digestible, ideal for weight management')
                    : (isMy ? 'ခွန်အားနှင့် အာဟာရပြည့်ဝစေသော ဟင်းလျာဖြစ်သည်' : 'Energy-dense and nourishing daily meal')}
                </span>
              </div>

              {currentNutrition.ingredientBreakdown && currentNutrition.ingredientBreakdown.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowIngredientCalories(!showIngredientCalories)}
                  className="text-xs font-bold text-amber-700 hover:text-amber-800 underline cursor-pointer"
                >
                  {showIngredientCalories
                    ? (isMy ? 'အသေးစိတ် ဝှက်မည် ▲' : 'Hide details ▲')
                    : (isMy ? 'ပစ္စည်းအလိုက် ကယ်လိုရီ ကြည့်မည် ▼' : 'View ingredient kcal ▼')}
                </button>
              )}
            </div>

            {/* Collapsible ingredient calorie breakdown */}
            {showIngredientCalories && currentNutrition.ingredientBreakdown && (
              <div className="p-3 rounded-xl bg-white border border-amber-200 space-y-1.5 animate-in fade-in duration-150">
                <span className="text-[11px] font-bold text-stone-700 block">
                  {isMy ? 'ဟင်းချက်ပစ္စည်း တစ်ခုချင်းစီ၏ ခန့်မှန်း ကယ်လိုရီ (Ingredient Breakdown):' : 'Ingredient Calorie Breakdown:'}
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {currentNutrition.ingredientBreakdown.map((item, i) => (
                    <div key={i} className="text-xs flex items-center justify-between p-1.5 rounded-lg bg-stone-50 border border-stone-100">
                      <span className="text-stone-800 font-medium truncate">{item.item}</span>
                      <span className="text-amber-700 font-bold shrink-0 ml-2">~{item.calories} kcal</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Ingredients Section with interactive checklist */}
          <div className="bg-amber-50/70 rounded-2xl p-3.5 sm:p-5 border border-amber-200/80">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-3">
              <h3 className="font-bold text-sm sm:text-base text-stone-900 flex items-center gap-2">
                <ChefHat className="w-5 h-5 text-amber-600 shrink-0" />
                <span>{getUIText('ingredientsTab', language)}</span>
              </h3>
              <span className="text-[11px] text-stone-500">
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
                    className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 cursor-pointer transition-all min-h-[42px] ${
                      isChecked
                        ? 'bg-emerald-50/80 border-emerald-300 text-stone-500 line-through'
                        : 'bg-white border-stone-200 hover:border-amber-400 text-stone-800'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      {isChecked ? (
                        <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0" />
                      ) : (
                        <Square className="w-4 h-4 text-stone-400 shrink-0" />
                      )}
                      <span className="text-xs sm:text-sm font-semibold truncate">
                        {isMy ? ing.itemMy : ing.itemEn || ing.itemMy}
                      </span>
                    </div>
                    <div className="text-xs text-stone-600 shrink-0 font-medium">
                      {ing.amount}
                    </div>
                  </div>
                );
              })}
            </div>

            {recipe.missingOrOptionalIngredients && recipe.missingOrOptionalIngredients.length > 0 && (
              <div className="mt-3 p-2.5 rounded-xl bg-white border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  {isMy ? 'မဖြစ်မနေ မလိုသော်လည်း ထည့်လျှင်ပိုကောင်းသော ပစ္စည်းများ: ' : 'Optional additions: '}
                  <strong>{recipe.missingOrOptionalIngredients.join('၊ ')}</strong>
                </span>
              </div>
            )}
          </div>

          {/* Step-by-Step Instructions */}
          <div>
            <h3 className="font-bold text-sm sm:text-base text-stone-900 mb-3 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-600 shrink-0" />
              <span>{getUIText('stepsTab', language)}</span>
            </h3>

            <div className="space-y-3 sm:space-y-4">
              {recipe.steps.map((step) => (
                <div
                  key={step.stepNumber}
                  className="p-3.5 sm:p-4 rounded-2xl bg-stone-50 border border-stone-200 hover:border-amber-300 transition-colors space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-6 h-6 rounded-full bg-amber-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                        {step.stepNumber}
                      </span>
                      <h4 className="font-bold text-stone-900 text-xs sm:text-base truncate">
                        {step.title}
                      </h4>
                    </div>

                    {step.timerMinutes && (
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold border border-amber-300 flex items-center gap-1 shrink-0">
                        <Clock className="w-3 h-3 text-amber-600 shrink-0" />
                        <span>{step.timerMinutes} {getUIText('minutes', language)}</span>
                      </span>
                    )}
                  </div>

                  <p className="text-stone-700 text-xs sm:text-sm pl-8 leading-relaxed">
                    {step.instruction}
                  </p>

                  {step.tip && (
                    <div className="ml-8 text-xs text-amber-800 bg-amber-50 p-2 rounded-xl border border-amber-200/70">
                      💡 <strong>Tip:</strong> {step.tip}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Chef Secrets & Nutrition */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            {recipe.chefTips && (
              <div className="p-3.5 sm:p-4 rounded-2xl bg-orange-50/70 border border-orange-200">
                <h4 className="font-bold text-orange-900 text-xs sm:text-sm mb-1 flex items-center gap-1.5">
                  <ChefHat className="w-4 h-4 text-orange-600 shrink-0" />
                  <span>{getUIText('chefTips', language)}</span>
                </h4>
                <p className="text-xs text-stone-700 leading-relaxed">{recipe.chefTips}</p>
              </div>
            )}

            {recipe.nutritionHighlights && (
              <div className="p-3.5 sm:p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200">
                <h4 className="font-bold text-emerald-900 text-xs sm:text-sm mb-1 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{getUIText('nutritionHighlights', language)}</span>
                </h4>
                <p className="text-xs text-stone-700 leading-relaxed">
                  {recipe.nutritionHighlights}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Modal Bottom Sticky Controls */}
        <div className="p-3 sm:p-4 bg-stone-50 border-t border-stone-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 shrink-0 pb-safe">
          <div className="flex items-center gap-2 order-2 sm:order-1">
            <button
              type="button"
              onClick={handleCopyRecipe}
              className="flex-1 sm:flex-initial p-2.5 px-3 rounded-xl border border-stone-300 bg-white hover:bg-stone-100 active:bg-stone-200 text-stone-700 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer min-h-[42px]"
              title={getUIText('copyRecipe', language)}
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="text-emerald-700">{getUIText('copiedSuccess', language)}</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-stone-500 shrink-0" />
                  <span>{getUIText('copyRecipe', language)}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onToggleBookmark(recipe)}
              className={`flex-1 sm:flex-initial p-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer min-h-[42px] ${
                isBookmarked
                  ? 'bg-amber-100 border-amber-300 text-amber-800'
                  : 'bg-white border-stone-300 text-stone-700 hover:bg-amber-50'
              }`}
            >
              <Bookmark className={`w-4 h-4 shrink-0 ${isBookmarked ? 'fill-current' : ''}`} />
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
              className="w-full sm:w-auto py-3 px-5 sm:px-6 rounded-2xl bg-amber-600 hover:bg-amber-700 active:bg-amber-800 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md shadow-amber-600/20 active:scale-95 transition-all cursor-pointer min-h-[44px]"
            >
              <Play className="w-4 h-4 fill-current shrink-0" />
              <span>{getUIText('startCooking', language)}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
