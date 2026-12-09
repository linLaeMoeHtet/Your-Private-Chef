import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChefHat,
  ChevronDown,
  Flame,
  Globe2,
  GraduationCap,
  Salad,
  Soup,
  UtensilsCrossed,
} from 'lucide-react';
import {
  GUIDED_COUNTRIES,
  GUIDED_PERSONAS,
  GUIDED_STYLES,
  GuidedPersonaId,
  GuidedStyleId,
} from '../data/guidedRecipes';
import { PERSONA_IMAGES, STYLE_IMAGES } from '../data/guidedVisuals';
import { SupportedLanguage } from '../types';

type OpenMenu = 'country' | 'style' | 'profile' | null;

interface GuidedDropdownsProps {
  language: SupportedLanguage;
  selectedCountry: string | null;
  onSelectCountry: (id: string) => void;
  selectedStyle: GuidedStyleId | null;
  onSelectStyle: (id: GuidedStyleId | null) => void;
  selectedPersona: GuidedPersonaId | null;
  onSelectPersona: (id: GuidedPersonaId | null) => void;
  includeAllCountry?: boolean;
  includeAllStyle?: boolean;
  allowClearPersona?: boolean;
  autoAdvance?: boolean;
  stepLabels?: boolean;
}

export const GuidedDropdowns: React.FC<GuidedDropdownsProps> = ({
  language,
  selectedCountry,
  onSelectCountry,
  selectedStyle,
  onSelectStyle,
  selectedPersona,
  onSelectPersona,
  includeAllCountry = false,
  includeAllStyle = false,
  allowClearPersona = false,
  autoAdvance = false,
  stepLabels = false,
}) => {
  const isMy = language === 'my';
  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const markImageFailed = (key: string) => {
    setFailedImages((prev) => ({ ...prev, [key]: true }));
  };

  const activeCountryMeta = GUIDED_COUNTRIES.find((c) => c.id === selectedCountry) || null;
  const activeStyleMeta = GUIDED_STYLES.find((s) => s.id === selectedStyle) || null;
  const activePersonaMeta = GUIDED_PERSONAS.find((p) => p.id === selectedPersona) || null;

  const getStyleIcon = (styleId: GuidedStyleId) => {
    switch (styleId) {
      case 'fry':
        return <Flame className="w-4 h-4" />;
      case 'soup':
        return <Soup className="w-4 h-4" />;
      case 'salad':
        return <Salad className="w-4 h-4" />;
      case 'curry':
        return <UtensilsCrossed className="w-4 h-4" />;
    }
  };

  return (
    <div ref={containerRef} className="grid grid-cols-1 md:grid-cols-3 gap-3.5 relative">
      {/* 1. Country Dropdown */}
      <div className="relative">
        <span className="ivory-label block mb-1.5">
          {stepLabels
            ? isMy
              ? 'Step 01 · နိုင်ငံ ရွေးချယ်ရန်'
              : 'Step 01 · Choose Country'
            : isMy
            ? 'နိုင်ငံ ရွေးချယ်ရန်'
            : 'Choose Country'}
        </span>
        <button
          type="button"
          onClick={() => setOpenMenu(openMenu === 'country' ? null : 'country')}
          aria-expanded={openMenu === 'country'}
          className={`w-full px-3.5 py-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-3 min-h-[56px] ${
            openMenu === 'country'
              ? 'bg-white border-[#2C2621] ring-2 ring-[#C19A6B]/30 shadow-sm'
              : activeCountryMeta
              ? 'bg-[#2C2621] text-[#FFFFF0] border-[#2C2621]'
              : 'bg-white/85 hover:border-[#C19A6B] text-[#2C2621] border-[#2C2621]/20'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {activeCountryMeta ? (
              <span className="text-xl shrink-0">{activeCountryMeta.flag}</span>
            ) : selectedCountry === 'all' ? (
              <span className="text-lg shrink-0">🌐</span>
            ) : (
              <span className="w-8 h-8 rounded-lg bg-[#C19A6B]/15 text-[#8A673D] flex items-center justify-center shrink-0">
                <Globe2 className="w-4 h-4" />
              </span>
            )}

            <div className="min-w-0">
              <span
                className={`text-xs sm:text-sm font-bold block truncate ${
                  openMenu === 'country'
                    ? 'text-[#2C2621]'
                    : activeCountryMeta
                    ? 'text-[#FFFFF0]'
                    : 'text-[#2C2621]'
                }`}
              >
                {activeCountryMeta
                  ? isMy
                    ? activeCountryMeta.nameMy
                    : activeCountryMeta.nameEn
                  : selectedCountry === 'all'
                  ? isMy
                    ? 'နိုင်ငံစုံ (အားလုံး)'
                    : 'All Countries'
                  : isMy
                  ? 'နိုင်ငံ ရွေးချယ်ရန်...'
                  : 'Select country...'}
              </span>
              <span
                className={`text-[10px] block truncate ${
                  openMenu === 'country'
                    ? 'text-[#2C2621]/55'
                    : activeCountryMeta
                    ? 'text-[#C19A6B]'
                    : 'text-[#2C2621]/55'
                }`}
              >
                {activeCountryMeta
                  ? activeCountryMeta.nativeName
                  : isMy
                  ? 'ထိုင်း · မြန်မာ · Spain · Cambodia · Lao · တရုတ်'
                  : 'Thailand · Myanmar · Spain · Cambodia · Laos · China'}
              </span>
            </div>
          </div>

          <ChevronDown
            className={`w-4 h-4 shrink-0 transition-transform duration-150 ${
              openMenu === 'country'
                ? 'rotate-180 text-[#2C2621]'
                : activeCountryMeta
                ? 'text-[#C19A6B]'
                : 'text-[#2C2621]/60'
            }`}
          />
        </button>

        {openMenu === 'country' && (
          <div className="absolute left-0 right-0 mt-1.5 z-50 bg-[#FFFFF0] rounded-xl border border-[#2C2621]/20 shadow-xl p-1.5 space-y-1 animate-in fade-in zoom-in-95 duration-150 max-h-[340px] overflow-y-auto">
            {includeAllCountry && (
              <button
                type="button"
                onClick={() => {
                  onSelectCountry('all');
                  setOpenMenu(null);
                }}
                className={`w-full px-3 py-2 rounded-lg text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  selectedCountry === 'all'
                    ? 'bg-[#2C2621] text-[#FFFFF0]'
                    : 'text-[#2C2621] hover:bg-[#C19A6B]/15'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-lg">🌐</span>
                  <div>
                    <span className="text-xs font-bold block">
                      {isMy ? 'နိုင်ငံစုံ (အားလုံး)' : 'All Countries'}
                    </span>
                    <span className={`text-[10px] ${selectedCountry === 'all' ? 'text-[#C19A6B]' : 'text-[#2C2621]/55'}`}>
                      International & Asian Mix
                    </span>
                  </div>
                </div>
                {selectedCountry === 'all' && <Check className="w-4 h-4 text-[#E5A33B] shrink-0" />}
              </button>
            )}

            {GUIDED_COUNTRIES.map((country) => {
              const isSelected = selectedCountry === country.id;
              return (
                <button
                  key={country.id}
                  type="button"
                  onClick={() => {
                    onSelectCountry(country.id);
                    if (autoAdvance && !selectedStyle) {
                      setOpenMenu('style');
                    } else {
                      setOpenMenu(null);
                    }
                  }}
                  className={`w-full px-3 py-2.5 rounded-lg text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#2C2621] text-[#FFFFF0]'
                      : 'text-[#2C2621] hover:bg-[#C19A6B]/15'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-xl shrink-0">{country.flag}</span>
                    <div className="min-w-0">
                      <span className="text-xs font-bold block truncate">
                        {isMy ? country.nameMy : country.nameEn}
                      </span>
                      <span
                        className={`text-[10px] block truncate ${
                          isSelected ? 'text-[#C19A6B]' : 'text-[#2C2621]/55'
                        }`}
                      >
                        {country.nativeName} · {isMy ? country.nameEn : country.nameMy}
                      </span>
                    </div>
                  </div>
                  {isSelected && <Check className="w-4 h-4 text-[#E5A33B] shrink-0" />}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 2. Cooking Style Dropdown */}
      <div className="relative">
        <span className="ivory-label block mb-1.5">
          {stepLabels
            ? isMy
              ? 'Step 02 · အချက်အပြုတ် (Style)'
              : 'Step 02 · Cooking Style'
            : isMy
            ? 'အချက်အပြုတ် ပုံစံ (Style)'
            : 'Cooking Style'}
        </span>
        <button
          type="button"
          onClick={() => setOpenMenu(openMenu === 'style' ? null : 'style')}
          aria-expanded={openMenu === 'style'}
          className={`w-full px-3.5 py-2 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-3 min-h-[56px] ${
            openMenu === 'style'
              ? 'bg-white border-[#2C2621] ring-2 ring-[#C19A6B]/30 shadow-sm'
              : activeStyleMeta
              ? 'bg-[#2C2621] text-[#FFFFF0] border-[#2C2621]'
              : 'bg-white/85 hover:border-[#C19A6B] text-[#2C2621] border-[#2C2621]/20'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {activeStyleMeta ? (
              <div className="w-10 h-9 rounded-md overflow-hidden shrink-0 border border-white/20 bg-white/10">
                {!failedImages[`trg-style-${activeStyleMeta.id}`] ? (
                  <img
                    src={STYLE_IMAGES[activeStyleMeta.id]}
                    alt={activeStyleMeta.labelEn}
                    referrerPolicy="no-referrer"
                    onError={() => markImageFailed(`trg-style-${activeStyleMeta.id}`)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[#E5A33B]">
                    {getStyleIcon(activeStyleMeta.id)}
                  </div>
                )}
              </div>
            ) : (
              <span className="w-9 h-9 rounded-lg bg-[#C19A6B]/15 text-[#8A673D] flex items-center justify-center shrink-0">
                <UtensilsCrossed className="w-4 h-4" />
              </span>
            )}

            <div className="min-w-0">
              <span
                className={`text-xs sm:text-sm font-bold block truncate ${
                  openMenu === 'style'
                    ? 'text-[#2C2621]'
                    : activeStyleMeta
                    ? 'text-[#FFFFF0]'
                    : 'text-[#2C2621]'
                }`}
              >
                {activeStyleMeta
                  ? `${activeStyleMeta.labelMy} (${activeStyleMeta.labelEn})`
                  : includeAllStyle
                  ? isMy
                    ? 'ပုံစံအားလုံး (Style ရွေးရန်)'
                    : 'Any Style (Choose Style)'
                  : isMy
                  ? 'Style ရွေးချယ်ရန်...'
                  : 'Select cooking style...'}
              </span>
              <span
                className={`text-[10px] block truncate ${
                  openMenu === 'style'
                    ? 'text-[#2C2621]/55'
                    : activeStyleMeta
                    ? 'text-[#C19A6B]'
                    : 'text-[#2C2621]/55'
                }`}
              >
                {activeStyleMeta
                  ? isMy
                    ? activeStyleMeta.descMy
                    : activeStyleMeta.descEn
                  : 'အကြော် · အပြုတ် · အသုပ် · Curry'}
              </span>
            </div>
          </div>

          <ChevronDown
            className={`w-4 h-4 shrink-0 transition-transform duration-150 ${
              openMenu === 'style'
                ? 'rotate-180 text-[#2C2621]'
                : activeStyleMeta
                ? 'text-[#C19A6B]'
                : 'text-[#2C2621]/60'
            }`}
          />
        </button>

        {openMenu === 'style' && (
          <div className="absolute left-0 right-0 mt-1.5 z-50 bg-[#FFFFF0] rounded-xl border border-[#2C2621]/20 shadow-xl p-1.5 space-y-1 animate-in fade-in zoom-in-95 duration-150 max-h-[360px] overflow-y-auto">
            {includeAllStyle && (
              <button
                type="button"
                onClick={() => {
                  onSelectStyle(null);
                  setOpenMenu(null);
                }}
                className={`w-full px-3 py-2 rounded-lg text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  selectedStyle === null
                    ? 'bg-[#2C2621] text-[#FFFFF0]'
                    : 'text-[#2C2621] hover:bg-[#C19A6B]/15'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className={`w-12 h-9 rounded-md flex items-center justify-center shrink-0 ${selectedStyle === null ? 'bg-white/10 text-[#E5A33B]' : 'bg-[#C19A6B]/15 text-[#8A673D]'}`}>
                    <UtensilsCrossed className="w-4 h-4" />
                  </span>
                  <div>
                    <span className="text-xs font-bold block">
                      {isMy ? 'ပုံစံအားလုံး (All)' : 'Any Style'}
                    </span>
                    <span className={`text-[10px] ${selectedStyle === null ? 'text-[#C19A6B]' : 'text-[#2C2621]/55'}`}>
                      {isMy ? 'အကြော်/အပြုတ်/အသုပ်/Curry စုံလင်' : 'All dish styles'}
                    </span>
                  </div>
                </div>
                {selectedStyle === null && <Check className="w-4 h-4 text-[#E5A33B] shrink-0" />}
              </button>
            )}

            {GUIDED_STYLES.map((style) => {
              const isSelected = selectedStyle === style.id;
              const imgKey = `dd-style-${style.id}`;
              return (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => {
                    onSelectStyle(style.id);
                    if (autoAdvance && !selectedPersona) {
                      setOpenMenu('profile');
                    } else {
                      setOpenMenu(null);
                    }
                  }}
                  className={`w-full p-2 rounded-lg text-left flex items-center justify-between gap-2.5 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#2C2621] text-[#FFFFF0]'
                      : 'text-[#2C2621] hover:bg-[#C19A6B]/15'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-14 h-11 rounded-md overflow-hidden shrink-0 border border-[#2C2621]/12 bg-[#2C2621]/5">
                      {!failedImages[imgKey] ? (
                        <img
                          src={STYLE_IMAGES[style.id]}
                          alt={style.labelEn}
                          referrerPolicy="no-referrer"
                          onError={() => markImageFailed(imgKey)}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-[#F7F1E1] text-[#8A673D]">
                          {getStyleIcon(style.id)}
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs sm:text-sm font-bold truncate">
                          {style.labelMy}
                        </span>
                        <span className={`text-[10px] font-mono ${isSelected ? 'text-[#C19A6B]' : 'text-[#2C2621]/55'}`}>
                          · {style.labelEn}
                        </span>
                      </div>
                      <p
                        className={`text-[10px] line-clamp-1 mt-0.5 ${
                          isSelected ? 'text-[#FFFFF0]/75' : 'text-[#2C2621]/60'
                        }`}
                      >
                        {isMy ? style.descMy : style.descEn}
                      </p>
                    </div>
                  </div>
                  {isSelected && <Check className="w-4 h-4 text-[#E5A33B] shrink-0" />}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. Cook Profile Dropdown */}
      <div className="relative">
        <span className="ivory-label block mb-1.5">
          {stepLabels
            ? isMy
              ? 'Step 03 · ချက်မည့်သူ (Profile)'
              : 'Step 03 · Cook Profile'
            : isMy
            ? 'ချက်မည့်သူ (Profile)'
            : 'Cook Profile'}
        </span>
        <button
          type="button"
          onClick={() => setOpenMenu(openMenu === 'profile' ? null : 'profile')}
          aria-expanded={openMenu === 'profile'}
          className={`w-full px-3.5 py-2 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-3 min-h-[56px] ${
            openMenu === 'profile'
              ? 'bg-white border-[#2C2621] ring-2 ring-[#C19A6B]/30 shadow-sm'
              : activePersonaMeta
              ? 'bg-[#2C2621] text-[#FFFFF0] border-[#2C2621]'
              : 'bg-white/85 hover:border-[#C19A6B] text-[#2C2621] border-[#2C2621]/20'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {activePersonaMeta ? (
              <div className="w-10 h-9 rounded-md overflow-hidden shrink-0 border border-white/20 bg-white/10">
                {!failedImages[`trg-persona-${activePersonaMeta.id}`] ? (
                  <img
                    src={PERSONA_IMAGES[activePersonaMeta.id]}
                    alt={activePersonaMeta.labelEn}
                    referrerPolicy="no-referrer"
                    onError={() => markImageFailed(`trg-persona-${activePersonaMeta.id}`)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[#E5A33B]">
                    {activePersonaMeta.id === 'student' ? (
                      <GraduationCap className="w-4 h-4" />
                    ) : (
                      <ChefHat className="w-4 h-4" />
                    )}
                  </div>
                )}
              </div>
            ) : (
              <span className="w-9 h-9 rounded-lg bg-[#E5A33B]/20 text-[#2C2621] flex items-center justify-center shrink-0">
                <ChefHat className="w-4 h-4" />
              </span>
            )}

            <div className="min-w-0">
              <span
                className={`text-xs sm:text-sm font-bold block truncate ${
                  openMenu === 'profile'
                    ? 'text-[#2C2621]'
                    : activePersonaMeta
                    ? 'text-[#FFFFF0]'
                    : 'text-[#2C2621]'
                }`}
              >
                {activePersonaMeta
                  ? isMy
                    ? `${activePersonaMeta.labelMy} (${activePersonaMeta.labelEn})`
                    : activePersonaMeta.labelEn
                  : isMy
                  ? 'Profile ရွေးချယ်ရန်...'
                  : 'Select cook profile...'}
              </span>
              <span
                className={`text-[10px] block truncate ${
                  openMenu === 'profile'
                    ? 'text-[#2C2621]/55'
                    : activePersonaMeta
                    ? 'text-[#C19A6B]'
                    : 'text-[#2C2621]/55'
                }`}
              >
                {activePersonaMeta
                  ? isMy
                    ? activePersonaMeta.badgeMy
                    : activePersonaMeta.badgeEn
                  : isMy
                  ? 'ကျောင်းသား (Student) · အိမ်ရှင်မ (Homemaker)'
                  : 'Student (Quick) · Homemaker (Family)'}
              </span>
            </div>
          </div>

          <ChevronDown
            className={`w-4 h-4 shrink-0 transition-transform duration-150 ${
              openMenu === 'profile'
                ? 'rotate-180 text-[#2C2621]'
                : activePersonaMeta
                ? 'text-[#C19A6B]'
                : 'text-[#2C2621]/60'
            }`}
          />
        </button>

        {openMenu === 'profile' && (
          <div className="absolute left-0 right-0 mt-1.5 z-50 bg-[#FFFFF0] rounded-xl border border-[#2C2621]/20 shadow-xl p-1.5 space-y-1 animate-in fade-in zoom-in-95 duration-150">
            {allowClearPersona && (
              <button
                type="button"
                onClick={() => {
                  onSelectPersona(null);
                  setOpenMenu(null);
                }}
                className={`w-full px-3 py-2 rounded-lg text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  selectedPersona === null
                    ? 'bg-[#2C2621] text-[#FFFFF0]'
                    : 'text-[#2C2621] hover:bg-[#C19A6B]/15'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className={`w-12 h-9 rounded-md flex items-center justify-center shrink-0 ${selectedPersona === null ? 'bg-white/10 text-[#E5A33B]' : 'bg-[#C19A6B]/15 text-[#8A673D]'}`}>
                    <ChefHat className="w-4 h-4" />
                  </span>
                  <div>
                    <span className="text-xs font-bold block">
                      {isMy ? 'ပုံမှန် (အားလုံး)' : 'Standard (Any)'}
                    </span>
                    <span className={`text-[10px] ${selectedPersona === null ? 'text-[#C19A6B]' : 'text-[#2C2621]/55'}`}>
                      {isMy ? 'ကျောင်းသားရော အိမ်ရှင်မပါ မျှတစွာ' : 'Balanced recipes for everyone'}
                    </span>
                  </div>
                </div>
                {selectedPersona === null && <Check className="w-4 h-4 text-[#E5A33B] shrink-0" />}
              </button>
            )}

            {GUIDED_PERSONAS.map((persona) => {
              const isSelected = selectedPersona === persona.id;
              const isStudent = persona.id === 'student';
              const imgKey = `dd-persona-${persona.id}`;
              return (
                <button
                  key={persona.id}
                  type="button"
                  onClick={() => {
                    onSelectPersona(persona.id);
                    setOpenMenu(null);
                  }}
                  className={`w-full p-2 rounded-lg text-left flex items-center justify-between gap-2.5 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#2C2621] text-[#FFFFF0]'
                      : 'text-[#2C2621] hover:bg-[#C19A6B]/15'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-14 h-11 rounded-md overflow-hidden shrink-0 border border-[#2C2621]/12 bg-[#2C2621]/5">
                      {!failedImages[imgKey] ? (
                        <img
                          src={PERSONA_IMAGES[persona.id]}
                          alt={persona.labelEn}
                          referrerPolicy="no-referrer"
                          onError={() => markImageFailed(imgKey)}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-[#F7F1E1] text-[#8A673D]">
                          {isStudent ? (
                            <GraduationCap className="w-4 h-4" />
                          ) : (
                            <ChefHat className="w-4 h-4" />
                          )}
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs sm:text-sm font-bold truncate">
                          {isMy ? persona.labelMy : persona.labelEn}
                        </span>
                        <span className={`text-[10px] font-mono ${isSelected ? 'text-[#C19A6B]' : 'text-[#2C2621]/55'}`}>
                          · {persona.labelEn}
                        </span>
                      </div>
                      <p
                        className={`text-[10px] line-clamp-1 mt-0.5 ${
                          isSelected ? 'text-[#FFFFF0]/75' : 'text-[#2C2621]/60'
                        }`}
                      >
                        {isMy ? persona.badgeMy : persona.badgeEn}
                      </p>
                    </div>
                  </div>
                  {isSelected && <Check className="w-4 h-4 text-[#E5A33B] shrink-0" />}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
