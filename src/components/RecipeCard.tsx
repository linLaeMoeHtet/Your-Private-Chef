import React from 'react';
import {
  Clock,
  Flame,
  Bookmark,
  ChevronRight,
  Play,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { Recipe, SupportedLanguage } from '../types';
import { getUIText } from '../utils/translations';
import { getCalorieBadgeDetails, calculateRecipeNutrition } from '../utils/calorieCalculator';

interface RecipeCardProps {
  recipe: Recipe;
  language: SupportedLanguage;
  onSelectRecipe: (recipe: Recipe) => void;
  onStartCooking: (recipe: Recipe) => void;
  onToggleBookmark: (recipe: Recipe) => void;
  isBookmarked: boolean;
}

export const RecipeCard: React.FC<RecipeCardProps> = ({
  recipe,
  language,
  onSelectRecipe,
  onStartCooking,
  onToggleBookmark,
  isBookmarked,
}) => {
  const isMy = language === 'my';
  const totalTime = (recipe.prepTimeMinutes || 0) + (recipe.cookTimeMinutes || 0);

  // Difficulty badge color
  const getDifficultyColor = (diff: string) => {
    if (diff.includes('လွယ်ကူ') || diff.toLowerCase().includes('easy')) {
      return 'bg-emerald-100 text-emerald-800 border-emerald-300';
    }
    if (diff.includes('အလယ်') || diff.toLowerCase().includes('medium')) {
      return 'bg-amber-100 text-amber-800 border-amber-300';
    }
    return 'bg-rose-100 text-rose-800 border-rose-300';
  };

  const hasFoodConflict = Boolean(recipe.foodConflictWarnings && recipe.foodConflictWarnings.length > 0);
  const nutrition = recipe.nutrition || calculateRecipeNutrition(recipe);
  const calorieBadge = getCalorieBadgeDetails(nutrition.calorieTier, language);

  return (
    <div className={`bg-white rounded-2xl sm:rounded-3xl border shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden group ${
      nutrition.calorieTier === 'low' ? 'border-emerald-300/90 ring-1 ring-emerald-200/50' : 'border-amber-200/90'
    }`}>
      <div>
        {/* Top Header Card Bar */}
        <div className={`p-4 sm:p-5 pb-3 bg-gradient-to-b border-b ${
          nutrition.calorieTier === 'low'
            ? 'from-emerald-50/60 via-amber-50/30 to-white border-emerald-100'
            : 'from-amber-50/70 to-white border-amber-100'
        }`}>
          <div className="flex items-start justify-between gap-2 sm:gap-3">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              {recipe.countryFlag && (
                <span className="text-sm px-1.5 py-0.5 rounded-lg bg-white border border-stone-200 shadow-xs" title={recipe.countryName}>
                  {recipe.countryFlag}
                </span>
              )}
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-600 text-white shadow-xs">
                {recipe.category || (isMy ? 'ဟင်းလျာ' : 'Dish')}
              </span>
              <span
                className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${getDifficultyColor(
                  recipe.difficulty || ''
                )}`}
              >
                {recipe.difficulty}
              </span>
              {recipe.pantryMatchScore && (
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-300 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                  <span>{recipe.pantryMatchScore}% {isMy ? 'ကိုက်ညီ' : 'Match'}</span>
                </span>
              )}
            </div>

            {/* Bookmark button */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleBookmark(recipe);
              }}
              className={`p-2 rounded-xl transition-colors cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center ${
                isBookmarked
                  ? 'bg-amber-500 text-white shadow-xs'
                  : 'bg-stone-100 text-stone-500 hover:text-amber-600 hover:bg-amber-50'
              }`}
              title={isBookmarked ? 'Remove bookmark' : 'Bookmark recipe'}
            >
              <Bookmark className="w-4 h-4 fill-current" />
            </button>
          </div>

          {/* Titles */}
          <h3 className="mt-2.5 sm:mt-3 text-base sm:text-lg font-bold text-stone-900 group-hover:text-amber-800 transition-colors leading-snug">
            {isMy ? recipe.titleMy : recipe.titleEn || recipe.titleNative || recipe.titleMy}
          </h3>
          {(recipe.titleEn || recipe.titleNative) && (
            <p className="text-xs text-stone-500 font-medium mt-0.5">
              {isMy ? recipe.titleEn : recipe.titleMy} {recipe.titleNative && `• ${recipe.titleNative}`}
            </p>
          )}

          {/* Calorie & Nutrition Highlight Banner */}
          <div className="mt-2.5 p-2 rounded-xl bg-stone-50/90 border border-stone-200/80 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <Flame className="w-4 h-4 text-orange-500 shrink-0" />
              <span className="text-xs font-black text-stone-900">
                {nutrition.caloriesPerServing} kcal
              </span>
              <span className="text-[11px] text-stone-500">
                / {isMy ? '၁ ပွဲ' : 'serving'}
              </span>
              <span className="text-[10px] text-stone-400 hidden sm:inline">
                ({isMy ? 'စုစုပေါင်း' : 'Total'}: {nutrition.totalCalories} kcal)
              </span>
            </div>

            <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border flex items-center gap-1 shrink-0 ${calorieBadge.bgClass} ${calorieBadge.textClass} ${calorieBadge.borderClass}`}>
              <span>{calorieBadge.icon}</span>
              <span>{calorieBadge.label}</span>
            </span>
          </div>

          {/* Food Conflict Alert Badge */}
          {hasFoodConflict && (
            <div className="mt-2 px-2.5 py-1 rounded-xl bg-rose-50 border border-rose-300 text-rose-800 text-[11px] font-bold flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
              <span>{recipe.foodConflictWarnings![0].title}</span>
            </div>
          )}

          {recipe.tagline && (
            <p className="text-xs text-stone-600 mt-2 line-clamp-2 leading-relaxed">
              {recipe.tagline}
            </p>
          )}
        </div>

        {/* Quick Stats Grid */}
        <div className="px-4 sm:px-5 py-2.5 grid grid-cols-4 gap-1 sm:gap-2 border-b border-stone-100 bg-stone-50/50 text-center">
          <div className="p-1 rounded-xl bg-white border border-stone-200/80">
            <span className="text-[10px] text-stone-500 block">{getUIText('cookTime', language)}</span>
            <span className="text-xs font-bold text-stone-800 flex items-center justify-center gap-1 mt-0.5">
              <Clock className="w-3 h-3 text-amber-600 shrink-0" />
              <span className="truncate">{totalTime > 0 ? `${totalTime}m` : `${recipe.cookTimeMinutes}m`}</span>
            </span>
          </div>

          <div className="p-1 rounded-xl bg-white border border-stone-200/80">
            <span className="text-[10px] text-stone-500 block">{getUIText('servings', language)}</span>
            <span className="text-xs font-bold text-stone-800 block mt-0.5 truncate">
              {recipe.servings} {getUIText('persons', language)}
            </span>
          </div>

          <div className="p-1 rounded-xl bg-white border border-stone-200/80">
            <span className="text-[10px] text-stone-500 block">{isMy ? 'ကယ်လိုရီ' : 'Calories'}</span>
            <span className={`text-xs font-extrabold block mt-0.5 truncate ${
              nutrition.calorieTier === 'low' ? 'text-emerald-700' : 'text-stone-800'
            }`}>
              {nutrition.caloriesPerServing} kcal
            </span>
          </div>

          <div className="p-1 rounded-xl bg-white border border-stone-200/80">
            <span className="text-[10px] text-stone-500 block">{getUIText('stepsTab', language)}</span>
            <span className="text-xs font-bold text-stone-800 block mt-0.5 truncate">
              {recipe.steps?.length || 0} {getUIText('step', language)}
            </span>
          </div>
        </div>

        {/* Ingredients Summary */}
        <div className="p-4 sm:p-5 space-y-2.5">
          <div>
            <span className="text-xs font-bold text-stone-700 block mb-1">
              {getUIText('ingredientsTab', language)}:
            </span>
            <div className="flex flex-wrap gap-1">
              {recipe.ingredients?.slice(0, 5).map((ing, i) => (
                <span
                  key={i}
                  className="text-xs px-2 py-0.5 rounded-lg bg-amber-50 text-amber-900 border border-amber-200"
                >
                  {isMy ? ing.itemMy : ing.itemEn || ing.itemMy}
                </span>
              ))}
              {recipe.ingredients && recipe.ingredients.length > 5 && (
                <span className="text-xs px-2 py-0.5 rounded-lg bg-stone-100 text-stone-600 font-semibold">
                  +{recipe.ingredients.length - 5}
                </span>
              )}
            </div>
          </div>

          {/* Missing items note if any */}
          {recipe.missingOrOptionalIngredients && recipe.missingOrOptionalIngredients.length > 0 && (
            <div className="text-[11px] text-amber-800 bg-amber-50/70 p-2 rounded-xl border border-amber-200/80 flex items-center gap-1.5">
              <span>
                {isMy ? 'ထပ်ဆောင်းထည့်နိုင်သော ပစ္စည်း:' : 'Optional staple:'}{' '}
                {recipe.missingOrOptionalIngredients.join('၊ ')}
              </span>
            </div>
          )}

          {/* Chef Tip sneak peek */}
          {recipe.chefTips && (
            <div className="text-[11px] text-stone-600 italic bg-stone-50 p-2 rounded-xl border border-stone-200 line-clamp-2">
              💡 {recipe.chefTips}
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="p-4 sm:p-5 pt-0 flex gap-2">
        <button
          type="button"
          onClick={() => onSelectRecipe(recipe)}
          className="flex-1 py-2 px-3 text-xs sm:text-sm font-bold text-stone-800 bg-stone-100 hover:bg-stone-200 active:bg-stone-300 rounded-xl transition-colors text-center border border-stone-200 flex items-center justify-center gap-1 min-h-[42px] cursor-pointer"
        >
          <span>{getUIText('viewDetails', language)}</span>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => onStartCooking(recipe)}
          className="flex-1 py-2 px-3 text-xs sm:text-sm font-bold text-white bg-amber-600 hover:bg-amber-700 active:bg-amber-800 rounded-xl transition-all shadow-md shadow-amber-600/20 text-center flex items-center justify-center gap-1.5 active:scale-95 min-h-[42px] cursor-pointer"
        >
          <Play className="w-3.5 h-3.5 fill-current shrink-0" />
          <span>{getUIText('startCooking', language)}</span>
        </button>
      </div>
    </div>
  );
};
