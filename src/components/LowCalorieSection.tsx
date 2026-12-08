import React, { useState, useMemo } from 'react';
import {
  Salad,
  Scale,
  ArrowRight,
} from 'lucide-react';
import { Recipe, SupportedLanguage } from '../types';
import { RecipeCard } from './RecipeCard';
import { LOW_CALORIE_RECIPES } from '../data/lowCalorieRecipes';
import { parseKcalNumber } from '../utils/calorieCalculator';

interface LowCalorieSectionProps {
  language: SupportedLanguage;
  onSelectRecipe: (recipe: Recipe) => void;
  onStartCooking: (recipe: Recipe) => void;
  onToggleBookmark: (recipe: Recipe) => void;
  isBookmarked: (recipe: Recipe) => boolean;
  onLoadIntoGenerator?: (ingredients: string[], cuisine: string) => void;
  customRecipes?: Recipe[];
}

export const LowCalorieSection: React.FC<LowCalorieSectionProps> = ({
  language,
  onSelectRecipe,
  onStartCooking,
  onToggleBookmark,
  isBookmarked,
  onLoadIntoGenerator,
  customRecipes,
}) => {
  const isMy = language === 'my';
  const [selectedKcalRange, setSelectedKcalRange] = useState<'all' | 'under150' | '150to250' | '250to350'>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const allPool = useMemo(() => {
    if (customRecipes && customRecipes.length > 0) {
      const customIds = new Set(customRecipes.map((r) => r.id));
      const rest = LOW_CALORIE_RECIPES.filter((r) => !customIds.has(r.id));
      return [...customRecipes, ...rest];
    }
    return LOW_CALORIE_RECIPES;
  }, [customRecipes]);

  const filteredRecipes = useMemo(() => {
    return allPool.filter((recipe) => {
      const kcal = recipe.nutrition?.caloriesPerServing || parseKcalNumber(recipe.estimatedCalories);

      if (selectedKcalRange === 'under150' && kcal > 150) return false;
      if (selectedKcalRange === '150to250' && (kcal < 150 || kcal > 250)) return false;
      if (selectedKcalRange === '250to350' && (kcal < 250 || kcal > 350)) return false;

      if (selectedCategory !== 'all') {
        if (!recipe.category.includes(selectedCategory)) return false;
      }

      return true;
    });
  }, [allPool, selectedKcalRange, selectedCategory]);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Editorial Low-Calorie Header Card */}
      <div className="ivory-card rounded-xl p-6 sm:p-8 border-[#3F624D]/25 bg-[#FFFFF0]/80">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 ivory-label">
              <span className="text-[#3F624D] font-semibold">
                {isMy ? 'ကယ်လိုရီနည်း အထူးကဏ္ဍ' : 'Healthy Picks'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">&lt; 350 kcal / serving</span>
              <span aria-hidden="true">·</span>
              <span>{filteredRecipes.length} {isMy ? 'မျိုး' : 'dishes'}</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold text-[#2C2621] leading-snug">
              {isMy
                ? 'ကယ်လိုရီနည်းသော ကျန်းမာရေးနှင့်ညီညွတ်သည့် ဟင်းချက်နည်းများ'
                : 'Low-Calorie & Healthy Home Recipes'}
            </h2>

            <p className="text-xs sm:text-sm text-[#2C2621]/70 leading-relaxed">
              {isMy
                ? 'ဆီပြန်ဟင်းများနေရာတွင် ဆီနည်း၊ အဆီမပါဘဲ ပရိုတင်းနှင့် အမျှင်ဓာတ်ကြွယ်ဝသော ချဉ်ပေါင်ဟင်း၊ ငါးပေါင်း၊ ကြက်ရင်အုံပြုတ်သုပ်နှင့် သီးစုံဟင်းချိုများဖြင့် ကျန်းမာစွာ ဝိတ်ထိန်းနိုင်ပါသည်။'
                : 'Curated calorie-conscious recipes under 350 kcal per serving, balanced for clean eating.'}
            </p>
          </div>

          <div className="bg-[#FFFFF0] rounded-lg p-4 border border-[#2C2621]/12 shrink-0 space-y-1">
            <span className="ivory-label block">{isMy ? 'ကယ်လိုရီ သက်သာမှု' : 'Calorie Savings'}</span>
            <div className="text-2xl font-serif font-bold text-[#3F624D] font-mono tabular-nums">
              -60% ~ -80% <span className="text-xs font-normal text-[#2C2621]/60">kcal</span>
            </div>
            <p className="text-[11px] text-[#2C2621]/60 max-w-[200px]">
              {isMy ? 'သာမန်ဆီပြန်ဟင်းများထက် ကယ်လိုရီ ၃၀၀+ သက်သာသည်' : 'Saves 300+ kcal vs heavy curries'}
            </p>
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="ivory-card rounded-xl p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            <span className="text-xs font-semibold text-[#2C2621]/65 shrink-0 mr-1 flex items-center gap-1">
              <Scale className="w-3.5 h-3.5 text-[#3F624D]" />
              <span>{isMy ? 'ကယ်လိုရီ:' : 'Cap:'}</span>
            </span>

            {[
              { id: 'all', my: 'အားလုံး (< 350 kcal)', en: 'All (< 350 kcal)' },
              { id: 'under150', my: 'အလွန်နည်း (< 150)', en: '< 150 kcal' },
              { id: '150to250', my: '၁၅၀ - ၂၅၀', en: '150 - 250' },
              { id: '250to350', my: '၂၅၀ - ၃၅၀', en: '250 - 350' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSelectedKcalRange(opt.id as any)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all shrink-0 cursor-pointer ${
                  selectedKcalRange === opt.id
                    ? 'bg-[#2C2621] text-[#FFFFF0]'
                    : 'bg-[#FFFFF0] text-[#2C2621]/75 border border-[#2C2621]/12 hover:border-[#2C2621]/30'
                }`}
              >
                {isMy ? opt.my : opt.en}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs font-semibold text-[#2C2621]/65 shrink-0">
              {isMy ? 'အမျိုးအစား:' : 'Type:'}
            </span>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="text-xs font-semibold px-3 py-1.5 rounded-md border border-[#2C2621]/20 bg-[#FFFFF0] text-[#2C2621] focus:outline-none focus:border-[#2C2621] cursor-pointer"
            >
              <option value="all">{isMy ? 'အားလုံး (All Types)' : 'All Types'}</option>
              <option value="ဟင်းခါး">{isMy ? 'ဟင်းခါး / စွပ်ပြုတ် (Soups)' : 'Soups'}</option>
              <option value="အသုပ်">{isMy ? 'အသုပ် (Salads)' : 'Salads'}</option>
              <option value="အပေါင်း">{isMy ? 'အပေါင်း / ပရိုတင်း (Steamed)' : 'Steamed'}</option>
              <option value="အကြော်နု">{isMy ? 'အကြော်နု (Light Stir-fry)' : 'Light Stir-fries'}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Low-Calorie Recipes Grid */}
      {filteredRecipes.length === 0 ? (
        <div className="p-8 text-center ivory-card rounded-xl text-[#2C2621]/65 space-y-2">
          <Salad className="w-8 h-8 text-[#3F624D] mx-auto" />
          <p className="font-semibold text-sm text-[#2C2621]">
            {isMy ? 'ရွေးချယ်ထားသော အတိုင်းအတာအတွင်း ဟင်းချက်နည်း မတွေ့ရှိပါ' : 'No recipes match this calorie range'}
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedKcalRange('all');
              setSelectedCategory('all');
            }}
            className="text-xs font-semibold text-[#3F624D] hover:underline cursor-pointer"
          >
            {isMy ? 'Filter အားလုံး ပြန်ဖွင့်မည်' : 'Reset filters'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredRecipes.map((recipe) => (
            <div key={recipe.id} className="flex flex-col">
              <RecipeCard
                recipe={recipe}
                language={language}
                onSelectRecipe={onSelectRecipe}
                onStartCooking={onStartCooking}
                onToggleBookmark={onToggleBookmark}
                isBookmarked={isBookmarked(recipe)}
              />

              {onLoadIntoGenerator && (
                <div className="mt-2 text-center">
                  <button
                    type="button"
                    onClick={() => onLoadIntoGenerator(recipe.mainIngredientsUsed, recipe.category)}
                    className="text-[11px] font-semibold text-[#3F624D] hover:text-[#2C2621] flex items-center justify-center gap-1 mx-auto py-1 px-2.5 rounded hover:bg-[#3F624D]/10 transition-colors cursor-pointer"
                  >
                    <span>{isMy ? 'ဤပစ္စည်းများဖြင့် AI ထံမှ အသစ်တောင်းမည်' : 'Load ingredients into AI Chef'}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
