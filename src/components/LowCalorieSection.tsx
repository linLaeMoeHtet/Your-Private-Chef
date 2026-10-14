import React, { useState, useMemo } from 'react';
import {
  Salad,
  Flame,
  Sparkles,
  Filter,
  CheckCircle2,
  ChefHat,
  HeartPulse,
  Scale,
  Soup,
  Fish,
  Utensils,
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
  customRecipes?: Recipe[]; // Optional dynamic generated recipes passed in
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

  // Combined pool: prioritize custom generated low-cal recipes if present, plus curated library
  const allPool = useMemo(() => {
    if (customRecipes && customRecipes.length > 0) {
      // Merge custom generated with library without duplicate IDs
      const customIds = new Set(customRecipes.map((r) => r.id));
      const rest = LOW_CALORIE_RECIPES.filter((r) => !customIds.has(r.id));
      return [...customRecipes, ...rest];
    }
    return LOW_CALORIE_RECIPES;
  }, [customRecipes]);

  // Filtered recipes
  const filteredRecipes = useMemo(() => {
    return allPool.filter((recipe) => {
      const kcal = recipe.nutrition?.caloriesPerServing || parseKcalNumber(recipe.estimatedCalories);

      // Kcal range filter
      if (selectedKcalRange === 'under150' && kcal > 150) return false;
      if (selectedKcalRange === '150to250' && (kcal < 150 || kcal > 250)) return false;
      if (selectedKcalRange === '250to350' && (kcal < 250 || kcal > 350)) return false;

      // Category filter
      if (selectedCategory !== 'all') {
        if (!recipe.category.includes(selectedCategory)) return false;
      }

      return true;
    });
  }, [allPool, selectedKcalRange, selectedCategory]);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Hero Low-Calorie Section Banner */}
      <div className="bg-gradient-to-r from-emerald-700 via-teal-700 to-emerald-800 rounded-3xl p-5 sm:p-7 text-white shadow-xl shadow-emerald-900/10 border border-emerald-600/60 relative overflow-hidden">
        {/* Subtle decorative background circle */}
        <div className="absolute -right-12 -top-12 w-48 h-48 bg-emerald-500/20 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-black uppercase tracking-wider bg-white/20 backdrop-blur-xs text-emerald-100 px-3 py-1 rounded-full flex items-center gap-1.5 border border-white/20">
                <Salad className="w-3.5 h-3.5" />
                <span>{isMy ? 'ကယ်လိုရီနည်း အထူးကဏ္ဍ' : 'Low-Calorie Section'}</span>
              </span>
              <span className="text-xs font-bold bg-amber-400 text-stone-900 px-2.5 py-0.5 rounded-full shadow-xs">
                🔥 &lt; 350 kcal / ပွဲ
              </span>
              <span className="text-xs font-bold bg-emerald-900/60 text-emerald-200 px-2 py-0.5 rounded-full border border-emerald-500/40">
                {filteredRecipes.length} {isMy ? 'မျိုး ရရှိနိုင်' : 'dishes'}
              </span>
            </div>

            <h2 className="text-xl sm:text-3xl font-black tracking-tight leading-snug">
              {isMy
                ? 'ကယ်လိုရီနည်းသော ကျန်းမာရေးနှင့်ညီညွတ်သည့် ဟင်းချက်နည်းများ'
                : 'Delicious Low-Calorie & Healthy Home Recipes'}
            </h2>

            <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed">
              {isMy
                ? 'ဆီပြန်ဟင်းများနေရာတွင် ဆီနည်း၊ အဆီမပါဘဲ ပရိုတင်းနှင့် အမျှင်ဓာတ်ကြွယ်ဝသော ချဉ်ပေါင်ဟင်း၊ ငါးပေါင်း၊ ကြက်ရင်အုံပြုတ်သုပ်နှင့် သီးစုံဟင်းချိုများဖြင့် ကျန်းမာစွာ ဝိတ်ထိန်းနိုင်ပါသည်။'
                : 'Nutritious, authentic low-calorie dishes under 350 kcal per serving. Designed for healthy living, weight management, and clean eating.'}
            </p>
          </div>

          {/* Quick Health Stats Card */}
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3.5 sm:p-4 border border-white/20 shrink-0 space-y-2 text-xs">
            <div className="flex items-center gap-2 text-emerald-200 font-bold">
              <HeartPulse className="w-4 h-4 text-rose-300" />
              <span>{isMy ? 'ကယ်လိုရီ သက်သာမှုနှုန်း' : 'Calorie Savings'}</span>
            </div>
            <div className="text-xl sm:text-2xl font-black text-white">
              -60% ~ -80% <span className="text-xs font-medium text-emerald-200">kcal</span>
            </div>
            <p className="text-[11px] text-emerald-100/80 max-w-[200px]">
              {isMy ? 'သာမန်ဆီပြန်ဟင်းများထက် ကယ်လိုရီ ၃၀၀+ သက်သာပါသည်' : 'Saves 300+ kcal compared to heavy curries'}
            </p>
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-5 border border-emerald-200/80 shadow-xs space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Calorie Range Selector Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            <span className="text-xs font-bold text-stone-500 shrink-0 mr-1 flex items-center gap-1">
              <Scale className="w-3.5 h-3.5 text-emerald-600" />
              <span>{isMy ? 'ကယ်လိုရီ ပမာဏ:' : 'Calorie Cap:'}</span>
            </span>

            <button
              type="button"
              onClick={() => setSelectedKcalRange('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                selectedKcalRange === 'all'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              {isMy ? 'အားလုံး (< 350 kcal)' : 'All (< 350 kcal)'}
            </button>

            <button
              type="button"
              onClick={() => setSelectedKcalRange('under150')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                selectedKcalRange === 'under150'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              {isMy ? 'အလွန်နည်း (< 150 kcal)' : 'Ultra Low (< 150 kcal)'}
            </button>

            <button
              type="button"
              onClick={() => setSelectedKcalRange('150to250')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                selectedKcalRange === '150to250'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              {isMy ? '၁၅၀ - ၂၅၀ kcal' : '150 - 250 kcal'}
            </button>

            <button
              type="button"
              onClick={() => setSelectedKcalRange('250to350')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                selectedKcalRange === '250to350'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              {isMy ? '၂၅၀ - ၃၅၀ kcal' : '250 - 350 kcal'}
            </button>
          </div>

          {/* Category quick dropdown or tags */}
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-xs font-bold text-stone-500 shrink-0">
              {isMy ? 'ဟင်းအမျိုးအစား:' : 'Type:'}
            </span>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="text-xs font-bold px-3 py-1.5 rounded-xl border border-stone-300 bg-white text-stone-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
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
        <div className="p-8 text-center bg-white rounded-3xl border border-stone-200 text-stone-500 space-y-2">
          <Salad className="w-8 h-8 text-emerald-400 mx-auto" />
          <p className="font-bold text-sm text-stone-700">
            {isMy ? 'ရွေးချယ်ထားသော အတိုင်းအတာအတွင်း ဟင်းချက်နည်း မတွေ့ရှိပါ' : 'No recipes match this calorie range'}
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedKcalRange('all');
              setSelectedCategory('all');
            }}
            className="text-xs font-bold text-emerald-700 hover:underline cursor-pointer"
          >
            {isMy ? 'Filter အားလုံး ပြန်ဖွင့်မည်' : 'Reset filters'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {filteredRecipes.map((recipe) => (
            <div key={recipe.id} className="relative">
              {/* Special Low Calorie Ribbon Banner */}
              <div className="absolute top-2 left-2 z-10 pointer-events-none">
                <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-600 text-white shadow-xs flex items-center gap-1">
                  <span>🥗</span>
                  <span>{recipe.nutrition?.caloriesPerServing || parseKcalNumber(recipe.estimatedCalories)} kcal</span>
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

              {onLoadIntoGenerator && (
                <div className="mt-1.5 text-center">
                  <button
                    type="button"
                    onClick={() => onLoadIntoGenerator(recipe.mainIngredientsUsed, recipe.category)}
                    className="text-[11px] font-bold text-emerald-700 hover:text-emerald-800 flex items-center justify-center gap-1 mx-auto py-1 px-2.5 rounded-lg hover:bg-emerald-50 transition-colors cursor-pointer"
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
