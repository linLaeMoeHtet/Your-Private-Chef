import React, { useState, useRef, useEffect } from 'react';
import { Bookmark, Languages, Utensils, ChevronDown } from 'lucide-react';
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
    <header className="sticky top-0 z-40 bg-[#FFFFF0]/92 backdrop-blur-md border-b border-[#2C2621]/10">
      <div className="max-w-5xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-3">
        {/* Brand / Logo */}
        <button
          onClick={onNewSearch}
          className="flex items-center gap-3 text-left group transition-opacity hover:opacity-85 min-w-0 flex-shrink cursor-pointer"
        >
          <ChefLogo size="md" variant="minimal-dark" />

          <div className="min-w-0 flex flex-col">
            <span className="font-serif font-bold text-base sm:text-lg tracking-tight text-[#2C2621] truncate">
              Your Private Chef
            </span>
            <span className="hidden md:block text-[11px] text-[#2C2621]/55 truncate">
              {getUIText('appSubtitle', language)}
            </span>
          </div>
        </button>

        {/* Action Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {/* New Cook / Reset */}
          <button
            onClick={onNewSearch}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#2C2621] hover:bg-[#2C2621]/5 rounded-lg transition-colors border border-[#2C2621]/15 cursor-pointer min-h-[38px]"
            title={getUIText('newRecipe', language)}
          >
            <Utensils className="w-3.5 h-3.5 text-[#C19A6B] shrink-0" />
            <span className="hidden sm:inline">{getUIText('newRecipe', language)}</span>
          </button>

          {/* Bookmarks / Saved */}
          <button
            onClick={onOpenBookmarks}
            className="relative flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#2C2621] hover:bg-[#2C2621]/5 rounded-lg transition-colors border border-[#2C2621]/15 cursor-pointer min-h-[38px]"
            title={getUIText('savedRecipes', language)}
          >
            <Bookmark className="w-3.5 h-3.5 text-[#C19A6B] shrink-0" />
            <span className="hidden sm:inline">{getUIText('savedRecipes', language)}</span>
            {bookmarkCount > 0 && (
              <span className="font-mono tabular-nums text-[11px] font-bold text-[#2C2621] bg-[#C19A6B]/25 px-1.5 py-0.2 rounded">
                {bookmarkCount}
              </span>
            )}
          </button>

          {/* Language Selector Dropdown */}
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setShowLangMenu(!showLangMenu)}
              className="flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#FFFFF0] bg-[#2C2621] hover:bg-[#3d352e] rounded-lg transition-colors cursor-pointer min-h-[38px]"
              title="Change Language"
            >
              <Languages className="w-3.5 h-3.5 text-[#C19A6B] shrink-0" />
              <span>{activeLangMeta.flag}</span>
              <span className="hidden xs:inline">{activeLangMeta.nativeName}</span>
              <ChevronDown className="w-3 h-3 text-[#FFFFF0]/70 shrink-0" />
            </button>

            {showLangMenu && (
              <div className="absolute right-0 mt-1.5 w-48 bg-[#FFFFF0] rounded-lg shadow-xl border border-[#2C2621]/15 py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
                <div className="px-3 py-1.5 ivory-label border-b border-[#2C2621]/10">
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
                          ? 'bg-[#C19A6B]/20 font-bold text-[#2C2621]'
                          : 'text-[#2C2621]/80 hover:bg-[#2C2621]/5'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-base">{langItem.flag}</span>
                        <span>{langItem.nativeName}</span>
                      </div>
                      <span className="text-[10px] font-mono text-[#2C2621]/45 uppercase">{langItem.code}</span>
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
