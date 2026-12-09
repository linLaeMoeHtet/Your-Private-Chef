import React from 'react';
import {
  Clock,
  Bookmark,
  ChevronRight,
  Play,
  AlertTriangle,
} from 'lucide-react';
import { Recipe, SupportedLanguage } from '../types';
import { getUIText } from '../utils/translations';
import { getCalorieBadgeDetails, calculateRecipeNutrition } from '../utils/calorieCalculator';
import {
  getLocaleLabel,
  getLocalizedIngredientName,
  getLocalizedRecipeCategory,
  getLocalizedRecipeChefTips,
  getLocalizedRecipeDifficulty,
  getLocalizedRecipeSubtitle,
  getLocalizedRecipeTagline,
  getLocalizedRecipeTitle,
} from '../utils/recipeLocale';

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

  const hasFoodConflict = Boolean(recipe.foodConflictWarnings && recipe.foodConflictWarnings.length > 0);
  const nutrition = recipe.nutrition || calculateRecipeNutrition(recipe);
  const calorieBadge = getCalorieBadgeDetails(nutrition.calorieTier, language);

  const displayTitle = getLocalizedRecipeTitle(recipe, language);
  const displaySubtitle = getLocalizedRecipeSubtitle(recipe, language);
  const displayTagline = getLocalizedRecipeTagline(recipe, language);
  const displayCategory = getLocalizedRecipeCategory(recipe, language);
  const displayDifficulty = getLocalizedRecipeDifficulty(recipe, language);
  const displayChefTips = getLocalizedRecipeChefTips(recipe, language);

  return (
    <div
      className={`ivory-card rounded-xl transition-all duration-200 flex flex-col justify-between overflow-hidden group hover:border-[#2C2621]/30 ${
        nutrition.calorieTier === 'low' ? 'border-[#3F624D]/35' : ''
      }`}
    >
      <div>
        {/* Top Editorial Header */}
        <div className="p-5 pb-4 border-b border-[#2C2621]/10">
          <div className="flex items-start justify-between gap-3">
            {/* Clean unboxed metadata kicker */}
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono text-[#2C2621]/65 uppercase tracking-wider">
              {recipe.countryFlag && <span>{recipe.countryFlag}</span>}
              <span className="font-semibold text-[#2C2621]/85">
                {displayCategory || 'Dish'}
              </span>
              {displayDifficulty && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{displayDifficulty}</span>
                </>
              )}
              {recipe.pantryMatchScore && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#3F624D] font-semibold">
                    {recipe.pantryMatchScore}% {getLocaleLabel('matchLabel', language)}
                  </span>
                </>
              )}
            </div>

            {/* Bookmark button */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleBookmark(recipe);
              }}
              className={`p-2 rounded-md transition-colors cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center shrink-0 ${
                isBookmarked
                  ? 'bg-[#2C2621] text-[#C19A6B]'
                  : 'bg-[#FFFFF0] text-[#2C2621]/50 hover:text-[#2C2621] border border-[#2C2621]/12'
              }`}
              title={isBookmarked ? 'Remove bookmark' : 'Bookmark recipe'}
            >
              <Bookmark className="w-4 h-4 fill-current" />
            </button>
          </div>

          {/* Serif Display Title */}
          <h3
            onClick={() => onSelectRecipe(recipe)}
            className="mt-2.5 font-serif text-lg sm:text-xl font-bold text-[#2C2621] group-hover:text-[#8A673D] transition-colors leading-snug cursor-pointer"
          >
            {displayTitle}
          </h3>
          {displaySubtitle && (
            <p className="text-xs text-[#2C2621]/55 font-medium mt-0.5">{displaySubtitle}</p>
          )}

          {/* Calorie & Nutrition Line */}
          <div className="mt-3 pt-2.5 border-t border-[#2C2621]/8 flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5 font-mono tabular-nums text-[#2C2621]">
              <span className="font-bold">{nutrition.caloriesPerServing} kcal</span>
              <span className="text-[#2C2621]/50">/ {getLocaleLabel('perServing', language)}</span>
            </div>
            <span className={`text-[11px] font-semibold px-2 py-0.5 rounded border ${calorieBadge.bgClass} ${calorieBadge.textClass} ${calorieBadge.borderClass}`}>
              {calorieBadge.label}
            </span>
          </div>

          {/* Food Conflict Alert */}
          {hasFoodConflict && (
            <div className="mt-2.5 px-2.5 py-1.5 rounded-md bg-rose-50 border border-rose-300 text-rose-900 text-[11px] font-semibold flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-700 shrink-0" />
              <span>{recipe.foodConflictWarnings![0].title}</span>
            </div>
          )}

          {displayTagline && (
            <p className="text-xs text-[#2C2621]/70 mt-2.5 line-clamp-2 leading-[1.65]">
              {displayTagline}
            </p>
          )}
        </div>

        {/* Hairline Metrics Bar */}
        <div className="px-5 py-2.5 grid grid-cols-3 divide-x divide-[#2C2621]/10 border-b border-[#2C2621]/10 bg-[#FFFFF0]/60 text-center">
          <div className="px-1">
            <span className="ivory-label !text-[9px] block">{getUIText('cookTime', language)}</span>
            <span className="text-xs font-semibold font-mono tabular-nums text-[#2C2621] flex items-center justify-center gap-1 mt-0.5">
              <Clock className="w-3 h-3 text-[#C19A6B] shrink-0" />
              <span>{totalTime > 0 ? `${totalTime}m` : `${recipe.cookTimeMinutes}m`}</span>
            </span>
          </div>

          <div className="px-1">
            <span className="ivory-label !text-[9px] block">{getUIText('servings', language)}</span>
            <span className="text-xs font-semibold font-mono tabular-nums text-[#2C2621] block mt-0.5">
              {recipe.servings} {getUIText('persons', language)}
            </span>
          </div>

          <div className="px-1">
            <span className="ivory-label !text-[9px] block">{getUIText('stepsTab', language)}</span>
            <span className="text-xs font-semibold font-mono tabular-nums text-[#2C2621] block mt-0.5">
              {recipe.steps?.length || 0} {getUIText('step', language)}
            </span>
          </div>
        </div>

        {/* Ingredients Summary */}
        <div className="p-5 space-y-2.5">
          <div>
            <span className="ivory-label block mb-1.5">
              {getUIText('ingredientsTab', language)}
            </span>
            <p className="text-xs text-[#2C2621]/80 leading-relaxed">
              {recipe.ingredients
                ?.slice(0, 5)
                .map((ing) => getLocalizedIngredientName(ing, language))
                .join(' · ')}
              {recipe.ingredients && recipe.ingredients.length > 5 && (
                <span className="text-[#2C2621]/50 font-mono ml-1">
                  +{recipe.ingredients.length - 5}
                </span>
              )}
            </p>
          </div>

          {recipe.missingOrOptionalIngredients && recipe.missingOrOptionalIngredients.length > 0 && (
            <p className="text-[11px] text-[#8A673D] leading-relaxed">
              {getLocaleLabel('optionalAdditions', language)}:{' '}
              {(isMy
                ? recipe.missingOrOptionalIngredients
                : recipe.missingOrOptionalIngredientsEn || recipe.missingOrOptionalIngredients
              ).join(isMy ? '၊ ' : ', ')}
            </p>
          )}

          {displayChefTips && (
            <p className="text-[11px] text-[#2C2621]/65 italic pt-1 border-t border-[#2C2621]/8 line-clamp-2">
              {displayChefTips}
            </p>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="p-5 pt-0 flex gap-2.5">
        <button
          type="button"
          onClick={() => onSelectRecipe(recipe)}
          className="flex-1 py-2.5 px-3 text-xs font-semibold text-[#2C2621] bg-[#FFFFF0] hover:bg-[#2C2621]/5 rounded-lg transition-colors text-center border border-[#2C2621]/20 flex items-center justify-center gap-1 min-h-[42px] cursor-pointer"
        >
          <span>{getUIText('viewDetails', language)}</span>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => onStartCooking(recipe)}
          className="flex-1 py-2.5 px-3 text-xs font-semibold text-[#FFFFF0] bg-[#2C2621] hover:bg-[#3f3730] rounded-lg transition-colors text-center flex items-center justify-center gap-1.5 min-h-[42px] cursor-pointer"
        >
          <Play className="w-3.5 h-3.5 fill-current text-[#C19A6B] shrink-0" />
          <span>{getUIText('startCooking', language)}</span>
        </button>
      </div>
    </div>
  );
};
