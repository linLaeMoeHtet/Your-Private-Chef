import React, { useState, useRef, useEffect } from 'react';
import { Bookmark, Languages, ChevronDown, LogIn, LogOut, User as UserIcon } from 'lucide-react';
import type { User } from 'firebase/auth';
import { ChefLogo } from './ChefLogo';
import { SupportedLanguage } from '../types';
import { SUPPORTED_LANGUAGES, getUIText } from '../utils/translations';

interface HeaderProps {
  language: SupportedLanguage;
  onChangeLanguage: (lang: SupportedLanguage) => void;
  activeTab: 'home' | 'generator' | 'low-calorie' | 'templates' | 'start-cooking';
  onSelectTab: (tab: 'home' | 'generator' | 'low-calorie' | 'templates' | 'start-cooking') => void;
  bookmarkCount: number;
  onOpenBookmarks: () => void;
  onNewSearch: () => void;
  user: User | null;
  authReady: boolean;
  isSigningIn: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  language,
  onChangeLanguage,
  activeTab,
  onSelectTab,
  bookmarkCount,
  onOpenBookmarks,
  onNewSearch,
  user,
  authReady,
  isSigningIn,
  onSignIn,
  onSignOut,
}) => {
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [showAccountMenu, setShowAccountMenu] = useState(false);
  const langMenuRef = useRef<HTMLDivElement>(null);
  const accountMenuRef = useRef<HTMLDivElement>(null);

  const activeLangMeta =
    SUPPORTED_LANGUAGES.find((l) => l.code === language) || SUPPORTED_LANGUAGES[0];

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (langMenuRef.current && !langMenuRef.current.contains(target)) {
        setShowLangMenu(false);
      }
      if (accountMenuRef.current && !accountMenuRef.current.contains(target)) {
        setShowAccountMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navItems: { id: 'generator' | 'low-calorie' | 'templates'; label: string }[] = [
    { id: 'generator', label: 'Your Chef' },
    { id: 'low-calorie', label: 'Healthy Picks' },
    { id: 'templates', label: 'Classic 10' },
  ];

  const firstName = user?.displayName?.trim().split(/\s+/)[0] || 'Chef';

  return (
    <header className="sticky top-0 z-40 bg-[#FFFFF0]/95 backdrop-blur-md border-b border-[#2C2621]/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-3 sm:gap-6">
        {/* Left Cluster: Logo + 3 Sections Right Beside the Logo */}
        <div className="flex items-center gap-4 lg:gap-7 min-w-0">
          <button
            type="button"
            onClick={onNewSearch}
            className="flex items-center gap-2.5 text-left hover:opacity-85 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ChefLogo size="md" variant="minimal-dark" />
            <span className="font-serif font-bold text-base sm:text-lg tracking-tight text-[#2C2621] whitespace-nowrap">
              Your Private Chef
            </span>
          </button>

          <span className="hidden md:block h-5 w-px bg-[#2C2621]/15 shrink-0" aria-hidden="true" />

          <nav className="hidden md:flex items-center gap-5 lg:gap-6" aria-label="Primary Sections">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectTab(item.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`relative py-1.5 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#2C2621]'
                      : 'text-[#2C2621]/60 hover:text-[#2C2621]'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span
                      className={`absolute left-0 right-0 -bottom-0.5 h-0.5 rounded-full ${
                        item.id === 'low-calorie' ? 'bg-[#3F624D]' : 'bg-[#D89B3C]'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Right Cluster: Saved, Language Selector & Sign in on the same row */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenBookmarks}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-xs font-semibold text-[#2C2621] hover:bg-[#2C2621]/5 rounded-lg transition-colors border border-[#2C2621]/15 cursor-pointer min-h-[38px] whitespace-nowrap shrink-0"
            title={getUIText('savedRecipes', language)}
          >
            <Bookmark className="w-3.5 h-3.5 text-[#C19A6B] shrink-0" />
            <span className="hidden sm:inline">{getUIText('savedRecipes', language)}</span>
            {bookmarkCount > 0 && (
              <span className="font-mono tabular-nums text-[11px] font-bold text-[#2C2621] bg-[#C19A6B]/25 px-1.5 rounded">
                {bookmarkCount}
              </span>
            )}
          </button>

          {/* Language Selector */}
          <div className="relative" ref={langMenuRef}>
            <button
              type="button"
              onClick={() => setShowLangMenu(!showLangMenu)}
              className="flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-2 text-xs font-semibold text-[#FFFFF0] bg-[#2C2621] hover:bg-[#3d352e] rounded-lg transition-colors cursor-pointer min-h-[38px] whitespace-nowrap shrink-0"
              title="Change Language"
            >
              <Languages className="w-3.5 h-3.5 text-[#C19A6B] shrink-0 hidden sm:inline" />
              <span>{activeLangMeta.flag}</span>
              <span className="hidden lg:inline">{activeLangMeta.nativeName}</span>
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
                      type="button"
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
                      <span className="text-[10px] font-mono text-[#2C2621]/45 uppercase">
                        {langItem.code}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Sign in / Signed-in User Account Button */}
          {!authReady ? (
            <div
              className="h-[38px] w-20 rounded-lg bg-[#2C2621]/10 animate-pulse shrink-0"
              aria-hidden="true"
            />
          ) : user ? (
            <div className="relative" ref={accountMenuRef}>
              <button
                type="button"
                onClick={() => setShowAccountMenu(!showAccountMenu)}
                className="flex items-center gap-2 pl-1.5 pr-2.5 py-1.5 rounded-lg border border-[#2C2621]/15 bg-white/75 hover:bg-white text-xs font-semibold text-[#2C2621] transition-colors cursor-pointer min-h-[38px] whitespace-nowrap shrink-0"
                title={user.displayName || 'Account'}
              >
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={firstName}
                    referrerPolicy="no-referrer"
                    className="w-6 h-6 rounded-full object-cover border border-[#2C2621]/15 shrink-0"
                  />
                ) : (
                  <span className="w-6 h-6 rounded-full bg-[#C19A6B]/25 text-[#2C2621] flex items-center justify-center shrink-0">
                    <UserIcon className="w-3.5 h-3.5" />
                  </span>
                )}
                <span className="hidden sm:inline max-w-[90px] truncate">{firstName}</span>
                <ChevronDown className="w-3 h-3 text-[#2C2621]/60 shrink-0" />
              </button>

              {showAccountMenu && (
                <div className="absolute right-0 mt-1.5 w-52 bg-[#FFFFF0] rounded-lg shadow-xl border border-[#2C2621]/15 py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
                  <div className="px-3 py-2 border-b border-[#2C2621]/10">
                    <p className="text-xs font-bold text-[#2C2621] truncate">
                      {user.displayName || 'Signed-in Chef'}
                    </p>
                    <p className="text-[11px] text-[#3F624D] font-medium mt-0.5">
                      {language === 'my' ? 'Saved recipes synced' : 'Cloud recipes synced'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAccountMenu(false);
                      onSignOut();
                    }}
                    className="w-full px-3 py-2 text-left text-xs font-semibold text-rose-800 hover:bg-rose-50 flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5 shrink-0" />
                    <span>Sign out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              disabled={isSigningIn}
              className="flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-bold text-[#2C2621] bg-[#E5A33B] hover:bg-[#d6932b] disabled:opacity-60 rounded-lg transition-colors cursor-pointer min-h-[38px] whitespace-nowrap shrink-0 shadow-xs"
            >
              <LogIn className="w-3.5 h-3.5 shrink-0" />
              <span>{isSigningIn ? 'Signing in...' : 'Sign in'}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
