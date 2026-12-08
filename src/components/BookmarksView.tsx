import React from 'react';
import { X, Bookmark, Trash2, Play, Clock } from 'lucide-react';
import { Recipe, SupportedLanguage } from '../types';
import { ChefLogo } from './ChefLogo';

interface BookmarksViewProps {
  language: SupportedLanguage;
  bookmarkedRecipes: Recipe[];
  onClose: () => void;
  onSelectRecipe: (recipe: Recipe) => void;
  onStartCooking: (recipe: Recipe) => void;
  onRemoveBookmark: (recipeId: string) => void;
}

export const BookmarksView: React.FC<BookmarksViewProps> = ({
  language,
  bookmarkedRecipes,
  onClose,
  onSelectRecipe,
  onStartCooking,
  onRemoveBookmark,
}) => {
  const isMy = language === 'my';

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-[#2C2621]/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-[#FFFFF0] rounded-t-2xl sm:rounded-xl max-w-2xl w-full h-[88dvh] sm:h-auto sm:max-h-[85vh] overflow-hidden shadow-2xl flex flex-col border border-[#2C2621]/15"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 bg-[#FFFFF0] border-b border-[#2C2621]/10 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3 min-w-0 pr-2">
            <div className="w-10 h-10 rounded-lg bg-[#2C2621] text-[#C19A6B] flex items-center justify-center shrink-0">
              <Bookmark className="w-5 h-5 fill-current" />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg font-bold text-[#2C2621] truncate">
                {isMy ? 'သိမ်းဆည်းထားသော ဟင်းချက်နည်းများ' : 'Saved Recipes'}
              </h2>
              <p className="text-xs font-mono text-[#2C2621]/60">
                {bookmarkedRecipes.length} {isMy ? 'ခု သိမ်းဆည်းထားသည်' : 'recipes bookmarked'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-[#2C2621]/8 text-[#2C2621]/70 hover:text-[#2C2621] transition-colors cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 overflow-y-auto flex-1 space-y-3 pb-safe">
          {bookmarkedRecipes.length === 0 ? (
            <div className="py-12 text-center text-[#2C2621]/60 space-y-3">
              <div className="flex justify-center">
                <ChefLogo size="lg" variant="minimal-light" />
              </div>
              <p className="text-sm font-semibold text-[#2C2621]">
                {isMy ? 'သိမ်းဆည်းထားသော ဟင်းချက်နည်း မရှိသေးပါ' : 'No saved recipes yet'}
              </p>
              <p className="text-xs text-[#2C2621]/55 max-w-xs mx-auto leading-relaxed">
                {isMy
                  ? 'ဟင်းချက်နည်းကတ်ပေါ်ရှိ အမှတ်အသား (Bookmark) ခလုတ်ကို နှိပ်၍ အချိန်မရွေး ပြန်ကြည့်နိုင်ရန် သိမ်းထားနိုင်ပါသည်။'
                  : 'Bookmark favorite recipes to quickly view or cook them anytime.'}
              </p>
            </div>
          ) : (
            bookmarkedRecipes.map((recipe) => (
              <div
                key={recipe.id}
                className="p-4 rounded-lg bg-white/75 border border-[#2C2621]/12 hover:border-[#C19A6B] transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
              >
                <div
                  className="flex-1 cursor-pointer min-w-0"
                  onClick={() => {
                    onClose();
                    onSelectRecipe(recipe);
                  }}
                >
                  <div className="flex items-center gap-2 mb-1 text-[11px] font-mono text-[#2C2621]/60">
                    <span className="font-semibold text-[#8A673D]">{recipe.category}</span>
                    <span>·</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-[#C19A6B] shrink-0" />
                      <span>{recipe.cookTimeMinutes} {isMy ? 'မိနစ်' : 'min'}</span>
                    </span>
                  </div>
                  <h4 className="font-serif font-bold text-[#2C2621] group-hover:text-[#8A673D] transition-colors text-base truncate">
                    {isMy ? recipe.titleMy : recipe.titleEn || recipe.titleMy}
                  </h4>
                  {(recipe.titleEn || recipe.titleMy) && (
                    <p className="text-xs text-[#2C2621]/55 truncate">
                      {isMy ? recipe.titleEn : recipe.titleMy}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#2C2621]/10">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onStartCooking(recipe);
                    }}
                    className="flex-1 sm:flex-initial py-2 px-4 rounded-lg bg-[#2C2621] hover:bg-[#3f3730] text-[#FFFFF0] font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer min-h-[38px]"
                  >
                    <Play className="w-3.5 h-3.5 fill-current text-[#C19A6B] shrink-0" />
                    <span>{isMy ? 'ချက်မည်' : 'Cook'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onRemoveBookmark(recipe.id)}
                    className="p-2 rounded-lg text-[#2C2621]/45 hover:text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer min-h-[38px] min-w-[38px] flex items-center justify-center"
                    title="Remove"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
