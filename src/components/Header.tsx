import React, { useState, useRef, useEffect } from 'react';
import { Bookmark, Languages, Utensils, Cpu, ChevronDown, Sparkles } from 'lucide-react';
import { ChefLogo } from './ChefLogo';
import { SupportedLanguage } from '../types';
import { SUPPORTED_LANGUAGES, getUIText } from '../utils/translations';

interface HeaderProps {
  language: SupportedLanguage;
  onChangeLanguage: (lang: SupportedLanguage) => void;
  bookmarkCount: number;
  onOpenBookmarks: () => void;
  onNewSearch: () => void;
  activeModelLabel?: string;
}

export const Header: React.FC<HeaderProps> = ({
  language,
  onChangeLanguage,
  bookmarkCount,
  onOpenBookmarks,
  onNewSearch,
  activeModelLabel = 'Google Gemini 3.8 Flash',
}) => {
  const [showLangMenu, setShowLangMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const activeLangMeta = SUPPORTED_LANGUAGES.find((l) => l.code === language) || SUPPORTED_LANGUAGES[0];

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowLangMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200/80 shadow-xs">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2">
        {/* Brand / Logo & Tag Name */}
        <button
          onClick={onNewSearch}
          className="flex items-center gap-2.5 sm:gap-3 text-left group transition-transform active:scale-95 min-w-0 flex-shrink cursor-pointer"
        >
          {/* Minimalist Logo Icon */}
          <ChefLogo size="md" variant="minimal-dark" />

          <div className="min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
              <span className="font-extrabold text-sm sm:text-base md:text-lg text-stone-900 group-hover:text-amber-800 transition-colors tracking-tight truncate">
                {getUIText('appTitle', language)}
              </span>

              {/* Tag Name: "Your Private Chef" */}
              <span className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-bold px-2 py-0.5 rounded-full bg-stone-900 text-amber-300 border border-stone-800 shadow-2xs tracking-wide shrink-0">
                <Sparkles className="w-2.5 h-2.5 text-amber-400" />
                <span>Your Private Chef</span>
              </span>

              <span className="hidden 2xl:inline-flex items-center gap-1 text-[11px] font-semibold bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded-full border border-emerald-300 truncate max-w-[190px]">
                <Cpu className="w-3 h-3 text-emerald-600 shrink-0" />
                <span className="truncate">{activeModelLabel}</span>
              </span>
            </div>
            <p className="text-[11px] text-stone-500 hidden md:block truncate mt-0.5">
              {getUIText('appSubtitle', language)}
            </p>
          </div>
        </button>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* New Cook / Reset */}
          <button
            onClick={onNewSearch}
            className="flex items-center gap-1 sm:gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-2 text-xs sm:text-sm font-semibold text-stone-700 hover:text-amber-700 bg-stone-100 hover:bg-amber-50 active:bg-amber-100 rounded-xl transition-colors border border-stone-200 cursor-pointer min-h-[38px]"
            title={getUIText('newRecipe', language)}
          >
            <Utensils className="w-4 h-4 text-amber-600 shrink-0" />
            <span className="hidden sm:inline">{getUIText('newRecipe', language)}</span>
          </button>

          {/* Bookmarks / Saved */}
          <button
            onClick={onOpenBookmarks}
            className="relative flex items-center gap-1 sm:gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-2 text-xs sm:text-sm font-semibold text-stone-700 hover:text-amber-700 bg-stone-100 hover:bg-amber-50 active:bg-amber-100 rounded-xl transition-colors border border-stone-200 cursor-pointer min-h-[38px]"
            title={getUIText('savedRecipes', language)}
          >
            <Bookmark className="w-4 h-4 text-amber-600 shrink-0" />
            <span className="hidden sm:inline">{getUIText('savedRecipes', language)}</span>
            {bookmarkCount > 0 && (
              <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-black text-white bg-amber-600 rounded-full shadow-xs">
                {bookmarkCount}
              </span>
            )}
          </button>

          {/* Language Selector Dropdown with 7 languages */}
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setShowLangMenu(!showLangMenu)}
              className="flex items-center justify-center gap-1 sm:gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-2 text-xs sm:text-sm font-bold text-amber-900 bg-amber-50 hover:bg-amber-100 active:bg-amber-200 border border-amber-300 rounded-xl transition-colors cursor-pointer min-h-[38px]"
              title="Change Language"
            >
              <Languages className="w-3.5 h-3.5 text-amber-700 shrink-0" />
              <span className="mr-0.5">{activeLangMeta.flag}</span>
              <span className="font-semibold">{activeLangMeta.nativeName}</span>
              <ChevronDown className="w-3 h-3 text-amber-700 shrink-0" />
            </button>

            {showLangMenu && (
              <div className="absolute right-0 mt-1.5 w-48 bg-white rounded-2xl shadow-xl border border-amber-200 py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
                <div className="px-3 py-1.5 text-[11px] font-bold text-stone-400 uppercase tracking-wider border-b border-stone-100">
                  Select Language
                </div>
                {SUPPORTED_LANGUAGES.map((langItem) => {
                  const isCurrent = langItem.code === language;
                  return (
                    <button
                      key={langItem.code}
                      onClick={() => {
                        onChangeLanguage(langItem.code);
                        setShowLangMenu(false);
                      }}
                      className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between transition-colors cursor-pointer ${
                        isCurrent
                          ? 'bg-amber-100/70 font-bold text-amber-900'
                          : 'text-stone-700 hover:bg-amber-50'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-base">{langItem.flag}</span>
                        <span>{langItem.nativeName}</span>
                      </div>
                      <span className="text-[10px] text-stone-400 uppercase">{langItem.name}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
