import React, { useState } from 'react';
import {
  Clock,
  Play,
  ChevronRight,
  Bookmark,
  Globe2,
} from 'lucide-react';
import { Recipe, SupportedLanguage } from '../types';
import { RECIPE_TEMPLATES } from '../data/recipeTemplates';
import { COUNTRY_OPTIONS, getUIText } from '../utils/translations';

interface RecipeTemplatesSectionProps {
  language: SupportedLanguage;
  onSelectRecipe: (recipe: Recipe) => void;
  onStartCooking: (recipe: Recipe) => void;
  onToggleBookmark: (recipe: Recipe) => void;
  isBookmarked: (recipe: Recipe) => boolean;
  onLoadIntoGenerator: (ingredients: string[], cuisine: string) => void;
}

export const RecipeTemplatesSection: React.FC<RecipeTemplatesSectionProps> = ({
  language,
  onSelectRecipe,
  onStartCooking,
  onToggleBookmark,
  isBookmarked,
}) => {
  const isMy = language === 'my';
  const [selectedCountry, setSelectedCountry] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = [
    { id: 'all', labelMy: 'ဟင်းအမျိုးအစား အားလုံး', labelEn: 'All Categories' },
    { id: 'ဆီပြန်ဟင်း', labelMy: 'ဆီပြန်ဟင်းများ', labelEn: 'Curries' },
    { id: 'ဟင်းချို', labelMy: 'ဟင်းချို / ဟင်းခါး', labelEn: 'Soups' },
    { id: 'အကြော်', labelMy: 'အကြော်အလှော်', labelEn: 'Stir-fries' },
    { id: 'အသုပ်', labelMy: 'အသုပ်', labelEn: 'Salads' },
    { id: 'မာလာ', labelMy: 'မာလာရှမ်းကော', labelEn: 'Mala' },
  ];

  const filteredTemplates = RECIPE_TEMPLATES.filter((recipe) => {
    if (selectedCountry !== 'all' && recipe.country !== selectedCountry) return false;
    if (selectedCategory !== 'all' && !recipe.category.includes(selectedCategory)) return false;
    return true;
  });

  const featuredRecipe = filteredTemplates[0] || RECIPE_TEMPLATES[0];

  return (
    <section className="mb-10 space-y-6">
      {/* Section Header */}
      <div className="space-y-4 border-b border-[#2C2621]/12 pb-6">
        <div>
          <span className="ivory-label block mb-1.5">
            {getUIText('tabTemplates', language)}
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#2C2621]">
            {isMy
              ? 'Classic 10 · ပစ္စည်းနည်းနည်းနဲ့ လွယ်ကူအရသာရှိတဲ့ ဟင်း ၁၀ မျိုး'
              : 'Classic 10 · Easy, Delicious Minimal-Ingredient Dishes'}
          </h2>
          <p className="text-xs sm:text-sm text-[#2C2621]/65 mt-1.5 max-w-2xl leading-relaxed">
            {isMy
              ? 'ပစ္စည်းအများကြီး မလိုဘဲ အိမ်မှာ လွယ်လွယ်ကူကူ ချက်စားနိုင်တဲ့ အရသာရှိ အိမ်ချက်ဟင်း ၁၀ မျိုးကို စုစည်းပေးထားပါတယ်။'
              : '10 comforting, easy-to-cook home dishes made with minimal ingredients and big flavor.'}
          </p>
        </div>

        {/* Country Selection */}
        <div className="space-y-2">
          <span className="text-xs font-semibold text-[#2C2621]/70 flex items-center gap-1.5">
            <Globe2 className="w-3.5 h-3.5 text-[#C19A6B]" />
            <span>{isMy ? 'နိုင်ငံအလိုက် ရွေးကြည့်မယ်:' : 'Filter by Country:'}</span>
          </span>
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
            {COUNTRY_OPTIONS.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelectedCountry(c.id)}
                className={`text-xs px-3.5 py-1.5 rounded-md font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer min-h-[36px] flex items-center gap-1.5 ${
                  selectedCountry === c.id
                    ? 'bg-[#2C2621] text-[#FFFFF0]'
                    : 'bg-[#FFFFF0] hover:bg-[#2C2621]/5 text-[#2C2621]/80 border border-[#2C2621]/15'
                }`}
              >
                <span>{c.flag}</span>
                <span>{c.label[language] || c.label['my']}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Category Selection */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`text-xs px-3 py-1.5 rounded-md font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCategory === cat.id
                  ? 'bg-[#C19A6B] text-[#2C2621]'
                  : 'bg-white/60 hover:bg-[#2C2621]/5 text-[#2C2621]/70 border border-[#2C2621]/10'
              }`}
            >
              {isMy ? cat.labelMy : cat.labelEn}
            </button>
          ))}
        </div>
      </div>

      {/* Featured Recipe Editorial Hero */}
      {featuredRecipe && (
        <div className="bg-[#2C2621] rounded-xl p-6 sm:p-8 text-[#FFFFF0] relative overflow-hidden">
          <div className="max-w-2xl space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-[#C19A6B]">
              <span>{isMy ? 'လွယ်ကူအရသာရှိ · အထူးရွေးချယ်မှု' : 'Classic Pick'}</span>
              {featuredRecipe.countryName && (
                <>
                  <span>·</span>
                  <span>{featuredRecipe.countryFlag} {featuredRecipe.countryName}</span>
                </>
              )}
              <span>·</span>
              <span>{featuredRecipe.prepTimeMinutes + featuredRecipe.cookTimeMinutes} {getUIText('minutes', language)}</span>
            </div>

            <h3 className="text-2xl sm:text-3xl font-bold tracking-tight leading-snug text-[#FFFFF0]">
              {isMy ? featuredRecipe.titleMy : featuredRecipe.titleEn || featuredRecipe.titleNative}
            </h3>
            <p className="text-xs sm:text-sm text-[#FFFFF0]/65 font-medium">
              {isMy ? featuredRecipe.titleEn : featuredRecipe.titleMy} {featuredRecipe.titleNative && `· ${featuredRecipe.titleNative}`}
            </p>

            <p className="text-xs sm:text-sm text-[#FFFFF0]/85 leading-relaxed">
              {featuredRecipe.tagline}
            </p>

            <p className="text-xs text-[#C19A6B] font-medium pt-1">
              {featuredRecipe.mainIngredientsUsed.join(' · ')}
            </p>

            <div className="pt-3 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onStartCooking(featuredRecipe)}
                className="py-2.5 px-5 rounded-lg bg-[#C19A6B] hover:bg-[#d2ac7e] text-[#2C2621] font-bold text-xs sm:text-sm flex items-center gap-2 transition-colors cursor-pointer min-h-[44px]"
              >
                <Play className="w-4 h-4 fill-current shrink-0" />
                <span>{getUIText('startCooking', language)}</span>
              </button>

              <button
                type="button"
                onClick={() => onSelectRecipe(featuredRecipe)}
                className="py-2.5 px-5 rounded-lg bg-white/10 hover:bg-white/15 text-[#FFFFF0] font-semibold text-xs sm:text-sm flex items-center gap-1.5 border border-white/20 transition-colors cursor-pointer min-h-[44px]"
              >
                <span>{getUIText('viewDetails', language)}</span>
                <ChevronRight className="w-4 h-4 shrink-0" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Grid of Filtered Templates */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredTemplates.map((template) => {
          const bookmarked = isBookmarked(template);
          const totalTime = template.prepTimeMinutes + template.cookTimeMinutes;

          return (
            <div
              key={template.id}
              className="ivory-card rounded-xl hover:border-[#2C2621]/30 transition-all duration-200 flex flex-col justify-between overflow-hidden group"
            >
              <div>
                <div className="p-5 pb-4 border-b border-[#2C2621]/10">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono text-[#2C2621]/65 uppercase tracking-wider">
                      {template.countryFlag && <span>{template.countryFlag}</span>}
                      <span className="font-semibold text-[#2C2621]/85">{template.category}</span>
                      <span>·</span>
                      <span>{template.difficulty}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleBookmark(template)}
                      className={`p-2 rounded-md transition-colors cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center ${
                        bookmarked
                          ? 'bg-[#2C2621] text-[#C19A6B]'
                          : 'bg-[#FFFFF0] text-[#2C2621]/50 hover:text-[#2C2621] border border-[#2C2621]/12'
                      }`}
                      title="Bookmark"
                    >
                      <Bookmark className="w-4 h-4 fill-current" />
                    </button>
                  </div>

                  <h3
                    onClick={() => onSelectRecipe(template)}
                    className="mt-2.5 text-lg font-bold text-[#2C2621] group-hover:text-[#8A673D] transition-colors leading-snug cursor-pointer"
                  >
                    {isMy ? template.titleMy : template.titleEn || template.titleNative}
                  </h3>
                  <p className="text-xs text-[#2C2621]/55 font-medium mt-0.5">
                    {isMy ? template.titleEn : template.titleMy} {template.titleNative && `· ${template.titleNative}`}
                  </p>

                  <p className="text-xs text-[#2C2621]/70 mt-2 line-clamp-2 leading-relaxed">
                    {template.tagline}
                  </p>
                </div>

                <div className="px-5 py-2.5 grid grid-cols-3 divide-x divide-[#2C2621]/10 border-b border-[#2C2621]/10 bg-[#FFFFF0]/60 text-center">
                  <div className="px-1">
                    <span className="ivory-label !text-[9px] block">{getUIText('cookTime', language)}</span>
                    <span className="text-xs font-semibold font-mono tabular-nums text-[#2C2621] flex items-center justify-center gap-1 mt-0.5">
                      <Clock className="w-3 h-3 text-[#C19A6B] shrink-0" />
                      <span>{totalTime} {getUIText('minutes', language)}</span>
                    </span>
                  </div>

                  <div className="px-1">
                    <span className="ivory-label !text-[9px] block">{getUIText('servings', language)}</span>
                    <span className="text-xs font-semibold font-mono tabular-nums text-[#2C2621] block mt-0.5">
                      {template.servings} {getUIText('persons', language)}
                    </span>
                  </div>

                  <div className="px-1">
                    <span className="ivory-label !text-[9px] block">{getUIText('stepsTab', language)}</span>
                    <span className="text-xs font-semibold font-mono tabular-nums text-[#2C2621] block mt-0.5">
                      {template.steps.length} {getUIText('step', language)}
                    </span>
                  </div>
                </div>

                <div className="p-5 space-y-2">
                  <p className="text-xs text-[#2C2621]/80 leading-relaxed">
                    {template.ingredients.slice(0, 4).map((ing) => (isMy ? ing.itemMy : ing.itemEn)).join(' · ')}
                    {template.ingredients.length > 4 && (
                      <span className="text-[#2C2621]/50 font-mono ml-1">+{template.ingredients.length - 4}</span>
                    )}
                  </p>

                  {template.chefTips && (
                    <p className="text-[11px] text-[#2C2621]/65 italic pt-1 border-t border-[#2C2621]/8 line-clamp-2">
                      {template.chefTips}
                    </p>
                  )}
                </div>
              </div>

              <div className="p-5 pt-0 flex gap-2.5">
                <button
                  type="button"
                  onClick={() => onSelectRecipe(template)}
                  className="flex-1 py-2.5 px-3 text-xs font-semibold text-[#2C2621] bg-[#FFFFF0] hover:bg-[#2C2621]/5 rounded-lg transition-colors text-center border border-[#2C2621]/20 flex items-center justify-center gap-1 cursor-pointer min-h-[42px]"
                >
                  <span>{getUIText('viewDetails', language)}</span>
                  <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => onStartCooking(template)}
                  className="flex-1 py-2.5 px-3 text-xs font-semibold text-[#FFFFF0] bg-[#2C2621] hover:bg-[#3f3730] rounded-lg transition-colors text-center flex items-center justify-center gap-1.5 cursor-pointer min-h-[42px]"
                >
                  <Play className="w-3.5 h-3.5 fill-current text-[#C19A6B] shrink-0" />
                  <span>{getUIText('startCooking', language)}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
