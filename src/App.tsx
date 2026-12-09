/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  BookOpen,
  AlertCircle,
  Camera,
  Bookmark,
  ArrowRight,
  Salad,
  UtensilsCrossed,
  Home,
} from 'lucide-react';
import heroTableSpreadImg from './assets/images/hero_home_cooking_spread_1796833445858.jpg';
import { Header } from './components/Header';
import { ChefLogo } from './components/ChefLogo';
import { CookTogetherPage } from './components/CookTogetherPage';
import { RecipeDetailModal } from './components/RecipeDetailModal';
import { CookingModeModal } from './components/CookingModeModal';
import { BookmarksView } from './components/BookmarksView';
import { RecipeTemplatesSection } from './components/RecipeTemplatesSection';
import { LowCalorieSection } from './components/LowCalorieSection';
import { StartCookingPage } from './components/StartCookingPage';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  setDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  ensureUserProfile,
  fromSavedRecipeDoc,
  googleProvider,
  handleFirestoreError,
  OperationType,
  toSafeRecipeDocId,
  toSavedRecipePayload,
} from './firebase';
import { Recipe, GenerationResult, SupportedLanguage } from './types';
import { generateLocalFallbackRecipes } from './utils/recipeFallback';
import { SUPPORTED_LANGUAGES, getUIText } from './utils/translations';
import { isRecipeLowCalorie } from './utils/calorieCalculator';

export default function App() {
  const [language, setLanguage] = useState<SupportedLanguage>('my');
  const isMy = language === 'my';

  // Recipe generation state
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Active generated results
  const [generationResult, setGenerationResult] = useState<GenerationResult | null>(null);
  const [guidedGenerationResult, setGuidedGenerationResult] = useState<GenerationResult | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [activeFilterCategory] = useState<string>('all');
  const [onlyLowCalorieFilter, setOnlyLowCalorieFilter] = useState(false);
  const [triggerPhotoUploadCount, setTriggerPhotoUploadCount] = useState(0);

  // Modals & Active recipe
  const [selectedRecipeForDetail, setSelectedRecipeForDetail] = useState<Recipe | null>(null);
  const [selectedRecipeForCooking, setSelectedRecipeForCooking] = useState<Recipe | null>(null);
  const [showBookmarksModal, setShowBookmarksModal] = useState(false);

  // Navigation tab: 'home' | 'generator' | 'low-calorie' | 'templates' | 'start-cooking'
  const [activeTab, setActiveTab] = useState<'home' | 'generator' | 'low-calorie' | 'templates' | 'start-cooking'>('home');
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  // Firebase Authentication state
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [fatalError, setFatalError] = useState<Error | null>(null);

  if (fatalError) {
    throw fatalError;
  }

  // Bookmarks: local fallback for guests, Firestore cloud sync when signed in
  const [localBookmarks, setLocalBookmarks] = useState<Recipe[]>(() => {
    try {
      const saved = localStorage.getItem('kitchen_chef_bookmarks');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [cloudBookmarks, setCloudBookmarks] = useState<Recipe[]>([]);
  const bookmarkedRecipes = user ? cloudBookmarks : localBookmarks;

  useEffect(() => {
    try {
      localStorage.setItem('kitchen_chef_bookmarks', JSON.stringify(localBookmarks));
    } catch (e) {
      console.warn('Failed to save bookmarks:', e);
    }
  }, [localBookmarks]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!authReady || !user?.uid) {
      setCloudBookmarks([]);
      return;
    }

    const uid = user.uid;
    void ensureUserProfile(user).catch((err) => {
      setFatalError(err instanceof Error ? err : new Error(String(err)));
    });

    const savedPath = `users/${uid}/savedRecipes`;
    const savedQuery = query(
      collection(db, 'users', uid, 'savedRecipes'),
      where('ownerId', '==', uid),
      limit(100)
    );

    const unsubscribe = onSnapshot(
      savedQuery,
      (snapshot) => {
        const docs = snapshot.docs
          .map((docSnap) => {
            const data = docSnap.data();
            const createdMs =
              data.createdAt && typeof data.createdAt.toMillis === 'function'
                ? data.createdAt.toMillis()
                : 0;
            return { recipe: fromSavedRecipeDoc(data), createdMs };
          })
          .sort((a, b) => b.createdMs - a.createdMs)
          .map((entry) => entry.recipe);
        setCloudBookmarks(docs);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, savedPath);
        } catch (wrappedErr) {
          setFatalError(wrappedErr instanceof Error ? wrappedErr : new Error(String(wrappedErr)));
        }
      }
    );

    return unsubscribe;
  }, [authReady, user]);

  const handleSignIn = async () => {
    setIsSigningIn(true);
    setErrorMessage(null);
    try {
      const credential = await signInWithPopup(auth, googleProvider);
      await ensureUserProfile(credential.user);

      // Sync any local guest bookmarks into the signed-in user's collection
      if (localBookmarks.length > 0) {
        for (const recipe of localBookmarks.slice(0, 20)) {
          const docId = toSafeRecipeDocId(recipe);
          const docPath = `users/${credential.user.uid}/savedRecipes/${docId}`;
          try {
            await setDoc(
              doc(db, 'users', credential.user.uid, 'savedRecipes', docId),
              toSavedRecipePayload(recipe, docId, credential.user.uid)
            );
          } catch (err) {
            handleFirestoreError(err, OperationType.CREATE, docPath);
          }
        }
      }
    } catch (err: unknown) {
      const code = typeof err === 'object' && err !== null && 'code' in err ? String((err as { code?: unknown }).code) : '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return;
      }
      if (err instanceof Error && err.message.startsWith('{"error":')) {
        setFatalError(err);
        return;
      }
      setErrorMessage(
        isMy
          ? 'Google အကောင့်ဖြင့် ဝင်ရောက်ရာတွင် အဆင်မပြေဖြစ်သွားပါသည်။ ထပ်မံကြိုးစားကြည့်ပါ။'
          : 'Could not complete Google sign-in. Please try again.'
      );
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setCloudBookmarks([]);
    } catch (err) {
      console.warn('Sign out failed:', err);
    }
  };

  const toggleBookmark = async (recipe: Recipe) => {
    if (user) {
      const matched = cloudBookmarks.find(
        (r) => r.id === recipe.id || r.titleMy === recipe.titleMy
      );
      const docId = toSafeRecipeDocId(matched || recipe);
      const docPath = `users/${user.uid}/savedRecipes/${docId}`;
      const docRef = doc(db, 'users', user.uid, 'savedRecipes', docId);

      try {
        await ensureUserProfile(user);
        if (matched) {
          await deleteDoc(docRef);
        } else {
          await setDoc(docRef, toSavedRecipePayload(recipe, docId, user.uid));
        }
      } catch (err) {
        try {
          if (err instanceof Error && err.message.startsWith('{"error":')) {
            throw err;
          }
          handleFirestoreError(
            err,
            matched ? OperationType.DELETE : OperationType.CREATE,
            docPath
          );
        } catch (wrappedErr) {
          setFatalError(wrappedErr instanceof Error ? wrappedErr : new Error(String(wrappedErr)));
        }
      }
      return;
    }

    setLocalBookmarks((prev) => {
      const exists = prev.some((r) => r.id === recipe.id || r.titleMy === recipe.titleMy);
      if (exists) {
        return prev.filter((r) => r.id !== recipe.id && r.titleMy !== recipe.titleMy);
      } else {
        return [{ ...recipe, isBookmarked: true }, ...prev];
      }
    });
  };

  const handleRemoveBookmark = async (id: string) => {
    if (user) {
      const target = cloudBookmarks.find((r) => r.id === id) || { id, titleEn: id, titleMy: id };
      const docId = toSafeRecipeDocId(target);
      const docPath = `users/${user.uid}/savedRecipes/${docId}`;
      try {
        await ensureUserProfile(user);
        await deleteDoc(doc(db, 'users', user.uid, 'savedRecipes', docId));
      } catch (err) {
        try {
          if (err instanceof Error && err.message.startsWith('{"error":')) {
            throw err;
          }
          handleFirestoreError(err, OperationType.DELETE, docPath);
        } catch (wrappedErr) {
          setFatalError(wrappedErr instanceof Error ? wrappedErr : new Error(String(wrappedErr)));
        }
      }
      return;
    }
    setLocalBookmarks((prev) => prev.filter((r) => r.id !== id));
  };

  const isRecipeBookmarked = (recipe: Recipe) => {
    return bookmarkedRecipes.some((r) => r.id === recipe.id || r.titleMy === recipe.titleMy);
  };

  const handleLoadTemplateIntoGenerator = (ingredients: string[], cuisine: string) => {
    setActiveTab('generator');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    handleGenerate({
      ingredients,
      pantryStaples: ['ဆီ', 'ဆား', 'ဟင်းခတ်မှုန့်', 'ကြက်သွန်နီ', 'ကြက်သွန်ဖြူ', 'ငံပြာရည်'],
      cuisineType: cuisine || 'အားလုံး',
      countryOrigin: 'all',
      cookingTimeMax: 'မည်သည့်အချိန်မဆို',
      servings: 2,
      dietary: '',
      model: 'gemini-3.1-flash-lite',
    });
  };

  const handleResetSearch = () => {
    setGenerationResult(null);
    setErrorMessage(null);
    setActiveTab('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Generate recipe via Express backend calling Gemini
  const handleGenerate = async (
    payload: {
      ingredients: string[];
      pantryStaples: string[];
      imageBase64?: string;
      cuisineType: string;
      countryOrigin?: string;
      cookingTimeMax: string;
      servings: number;
      dietary: string;
      model?: string;
      cookingPersona?: 'student' | 'homemaker';
    },
    targetMode: 'home' | 'guided' = 'home'
  ) => {
    setIsLoading(true);
    setErrorMessage(null);
    setLoadingMessage(getUIText('loadingGenerating', language));

    const anchorId = targetMode === 'guided' ? 'guided-ai-results-anchor' : 'recipes-result-anchor';
    const applyResult = (resultData: GenerationResult) => {
      if (targetMode === 'guided') {
        setGuidedGenerationResult(resultData);
      } else {
        setGenerationResult(resultData);
      }
    };

    const statusInterval = setInterval(() => {
      setLoadingMessage((prev) => {
        if (prev.includes('စဉ်းစား')) {
          return isMy
            ? 'ချက်ရလွယ်ပြီး အရသာရှိမယ့် ဟင်းလျာတွေ ရွေးပေးနေပါတယ်...'
            : 'Putting together step-by-step home recipes...';
        }
        if (prev.includes('ရွေး')) {
          return isMy
            ? 'ချက်ချိန်နဲ့ အရသာလျှို့ဝှက်ချက်လေးတွေ ထည့်ပေးနေပါတယ်...'
            : 'Adding cooking timers and helpful kitchen tips...';
        }
        return isMy
          ? 'ချက်နည်းအဆင့်ဆင့် ပြင်ဆင်ပြီးပါတော့မယ်...'
          : 'Almost ready for your kitchen...';
      });
    }, 2800);

    try {
      const response = await fetch('/api/recipe/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...payload,
          language,
        }),
      });

      clearInterval(statusInterval);

      let data: any = null;

      if (!response.ok) {
        data = generateLocalFallbackRecipes({
          ingredients: payload.ingredients.length > 0 ? payload.ingredients : ['ကြက်သား', 'အာလူး'],
          pantryStaples: payload.pantryStaples,
          cuisineType: payload.cuisineType,
          countryOrigin: payload.countryOrigin || 'all',
          servings: payload.servings,
          language,
          cookingPersona: payload.cookingPersona,
        });
      } else {
        data = await response.json();
      }

      if (!data.recipes || data.recipes.length === 0) {
        data = generateLocalFallbackRecipes({
          ingredients: payload.ingredients.length > 0 ? payload.ingredients : ['ကြက်သား', 'အာလူး'],
          pantryStaples: payload.pantryStaples,
          cuisineType: payload.cuisineType,
          countryOrigin: payload.countryOrigin || 'all',
          servings: payload.servings,
          language,
          cookingPersona: payload.cookingPersona,
        });
      }

      applyResult(data);

      setTimeout(() => {
        const resultsEl = document.getElementById(anchorId);
        if (resultsEl) {
          resultsEl.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    } catch (err: any) {
      clearInterval(statusInterval);
      console.warn('Recipe generation error, engaging smart recipe engine:', err);
      const fallbackData = generateLocalFallbackRecipes({
        ingredients: payload.ingredients.length > 0 ? payload.ingredients : ['ကြက်သား', 'အာလူး'],
        pantryStaples: payload.pantryStaples,
        cuisineType: payload.cuisineType,
        countryOrigin: payload.countryOrigin || 'all',
        servings: payload.servings,
        language,
        cookingPersona: payload.cookingPersona,
      });
      applyResult(fallbackData);
      setTimeout(() => {
        const resultsEl = document.getElementById(anchorId);
        if (resultsEl) {
          resultsEl.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  };

  const handleStartCookingNow = () => {
    setErrorMessage(null);
    setActiveTab('start-cooking');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenYourChefPage = (triggerPhoto = false) => {
    setErrorMessage(null);
    setActiveTab('generator');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (triggerPhoto) {
      setTimeout(() => {
        setTriggerPhotoUploadCount((c) => c + 1);
      }, 120);
    }
  };

  // Auto-localize active generated results if user switches language after generation
  const attemptedLocalizationRef = React.useRef<Set<string>>(new Set());

  useEffect(() => {
    const needsLocalization = (res: GenerationResult | null) => {
      if (!res?.recipes?.length) return false;
      const attemptKey = `${language}:${res.recipes.map((r) => r.id).join(',')}`;
      if (attemptedLocalizationRef.current.has(attemptKey)) return false;
      const sample = res.recipes[0];
      if (!sample?.steps?.length) return false;
      const firstStep = sample.steps[0];
      if (firstStep.translations?.[language]) return false;
      if (res.generatedLanguage === language) return false;
      if (language === 'my' && sample.titleMy && firstStep.title) return false;
      if (language === 'en' && (firstStep.titleEn || firstStep.instructionEn)) return false;
      return true;
    };

    const localizeResult = async (
      res: GenerationResult,
      setter: React.Dispatch<React.SetStateAction<GenerationResult | null>>
    ) => {
      const attemptKey = `${language}:${res.recipes.map((r) => r.id).join(',')}`;
      attemptedLocalizationRef.current.add(attemptKey);
      setIsTranslating(true);
      try {
        const resp = await fetch('/api/recipe/localize', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            recipes: res.recipes,
            kitchenSummary: res.kitchenSummary || '',
            targetLanguage: language,
          }),
        });
        if (resp.ok) {
          const data = await resp.json();
          if (data?.localized && data?.recipes?.length) {
            setter((prev) =>
              prev
                ? {
                    ...prev,
                    kitchenSummary: data.kitchenSummary || prev.kitchenSummary,
                    recipes: data.recipes,
                  }
                : prev
            );
          }
        }
      } catch (err) {
        console.warn('Auto-localization skipped:', err);
      } finally {
        setIsTranslating(false);
      }
    };

    if (generationResult && needsLocalization(generationResult)) {
      void localizeResult(generationResult, setGenerationResult);
    }
    if (guidedGenerationResult && needsLocalization(guidedGenerationResult)) {
      void localizeResult(guidedGenerationResult, setGuidedGenerationResult);
    }
  }, [language, generationResult, guidedGenerationResult]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFFF0] text-[#2C2621] selection:bg-[#C19A6B]/30 selection:text-[#2C2621] font-sans">
      {/* Top Navigation: Logo + 3 Sections (Your Chef, Healthy Picks, Classic 10) + Saved/Language + Sign in */}
      <Header
        language={language}
        onChangeLanguage={setLanguage}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        bookmarkCount={bookmarkedRecipes.length}
        onOpenBookmarks={() => setShowBookmarksModal(true)}
        onNewSearch={handleResetSearch}
        user={user}
        authReady={authReady}
        isSigningIn={isSigningIn}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-6 sm:py-10 pb-24 sm:pb-14">
        {/* 1. Healthy Picks Section Tab View */}
        {activeTab === 'low-calorie' && (
          <div className="animate-in fade-in duration-200">
            <LowCalorieSection
              language={language}
              onSelectRecipe={(r) => setSelectedRecipeForDetail(r)}
              onStartCooking={(r) => setSelectedRecipeForCooking(r)}
              onToggleBookmark={(r) => toggleBookmark(r)}
              isBookmarked={(r) => isRecipeBookmarked(r)}
              onLoadIntoGenerator={handleLoadTemplateIntoGenerator}
              customRecipes={generationResult?.recipes.filter(isRecipeLowCalorie)}
            />
          </div>
        )}

        {/* 2. Classic 10 Tab View */}
        {activeTab === 'templates' && (
          <div className="animate-in fade-in duration-200">
            <RecipeTemplatesSection
              language={language}
              onSelectRecipe={(r) => setSelectedRecipeForDetail(r)}
              onStartCooking={(r) => setSelectedRecipeForCooking(r)}
              onToggleBookmark={(r) => toggleBookmark(r)}
              isBookmarked={(r) => isRecipeBookmarked(r)}
              onLoadIntoGenerator={handleLoadTemplateIntoGenerator}
            />
          </div>
        )}

        {/* 3. Guided Start Cooking Page View */}
        {activeTab === 'start-cooking' && (
          <StartCookingPage
            language={language}
            onBackHome={() => {
              setActiveTab('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectRecipe={(r) => setSelectedRecipeForDetail(r)}
            onStartCooking={(r) => setSelectedRecipeForCooking(r)}
            onToggleBookmark={(r) => toggleBookmark(r)}
            isBookmarked={(r) => isRecipeBookmarked(r)}
            onGenerateAI={(payload) => handleGenerate(payload, 'guided')}
            aiResult={guidedGenerationResult}
            isLoadingAI={isLoading}
            loadingMessageAI={loadingMessage}
            errorAI={errorMessage}
            onDismissErrorAI={() => setErrorMessage(null)}
            isTranslatingAI={isTranslating}
          />
        )}

        {/* 4. Dedicated "Let's Cook Something Together!" (Your Chef) Page */}
        {activeTab === 'generator' && (
          <CookTogetherPage
            language={language}
            onBackHome={() => {
              setActiveTab('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onGenerate={(payload) => handleGenerate(payload, 'home')}
            isLoading={isLoading}
            loadingMessage={loadingMessage}
            errorMessage={errorMessage}
            onDismissError={() => setErrorMessage(null)}
            triggerPhotoUploadCount={triggerPhotoUploadCount}
            generationResult={generationResult}
            onlyLowCalorieFilter={onlyLowCalorieFilter}
            onToggleLowCalorieFilter={setOnlyLowCalorieFilter}
            onSelectRecipe={(r) => setSelectedRecipeForDetail(r)}
            onStartCooking={(r) => setSelectedRecipeForCooking(r)}
            onToggleBookmark={(r) => toggleBookmark(r)}
            isBookmarked={(r) => isRecipeBookmarked(r)}
            onOpenHealthyPicks={() => {
              setActiveTab('low-calorie');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onLoadTemplateIntoGenerator={handleLoadTemplateIntoGenerator}
            isTranslating={isTranslating}
          />
        )}

        {/* 5. Home Page View */}
        {activeTab === 'home' && (
          <div className="space-y-12 animate-in fade-in duration-200">
            {/* Editorial 2-Column Hero */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center py-2 sm:py-6">
              {/* Left Column: Headline, Mission Sub-header, Start Cooking Now CTA */}
              <div className="lg:col-span-6 space-y-5 text-left">
                <h1 className="font-serif font-bold text-[#2C2621] text-3xl sm:text-4xl lg:text-[2.75rem] leading-[1.15] text-balance">
                  A little taste of home, wherever life takes you.
                </h1>

                <div className="space-y-2.5 max-w-xl">
                  <p className="text-sm sm:text-base text-[#2C2621]/75 leading-relaxed">
                    Our mission is to bring the warmth of home to those living far from family, one comforting meal at a time. Because no one should feel alone in their kitchen.
                  </p>
                  {isMy && (
                    <p className="text-xs sm:text-sm text-[#2C2621]/60 leading-relaxed">
                      အိမ်နဲ့ဝေးနေချိန်တိုင်း မိသားစုလက်ရာ နွေးထွေးမှုလေးကို ကိုယ့်မီးဖိုချောင်ထဲမှာပဲ ပြန်ခံစားရစေချင်ပါတယ်။
                    </p>
                  )}
                </div>

                <div className="pt-1 space-y-4">
                  <button
                    type="button"
                    onClick={handleStartCookingNow}
                    className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[#E5A33B] hover:bg-[#d6932b] active:scale-[0.99] text-[#2C2621] font-bold text-sm sm:text-base shadow-sm transition-all cursor-pointer min-h-[48px]"
                  >
                    <span>Start Cooking Now</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>

                  {/* Clean Typographic Section Quick-Links */}
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#2C2621]/65 pt-1">
                    <button
                      type="button"
                      onClick={() => handleOpenYourChefPage(false)}
                      className="font-semibold text-[#2C2621] hover:underline underline-offset-4 cursor-pointer"
                    >
                      Your Chef
                    </button>
                    <span aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('low-calorie');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="hover:text-[#3F624D] hover:underline underline-offset-4 cursor-pointer"
                    >
                      Healthy Picks
                    </button>
                    <span aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('templates');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="hover:text-[#8A673D] hover:underline underline-offset-4 cursor-pointer"
                    >
                      Classic 10
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Column: Warm Family Home-Cooking Spread Photo */}
              <div className="lg:col-span-6">
                <div className="relative rounded-xl overflow-hidden border border-[#2C2621]/12 bg-[#2C2621]/5 aspect-[4/3] shadow-sm">
                  {!heroImgFailed ? (
                    <img
                      src={heroTableSpreadImg}
                      alt="Warm family home-cooked meal spread shared around a dining table"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#F7F1E1] to-[#EFE5CF] text-[#2C2621]/70">
                      <UtensilsCrossed className="w-10 h-10 text-[#C19A6B] mb-3" />
                      <p className="font-serif font-bold text-lg text-[#2C2621]">Your Private Chef</p>
                      <p className="text-xs mt-1">Warm home-cooked meals, wherever you are.</p>
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* Three Dedicated Section Cards */}
            <section className="space-y-6 pt-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Section 1: Your Chef -> Dedicated "Let's Cook Something Together!" Page */}
                <div className="ivory-card rounded-xl p-7 flex flex-col justify-between gap-5">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="ivory-label text-[#8A673D]">01 · Your Chef</span>
                      <Sparkles className="w-4 h-4 text-[#E5A33B]" />
                    </div>
                    <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#2C2621]">
                      Let’s Cook Something Together!
                    </h2>
                    <p className="text-xs sm:text-sm text-[#2C2621]/65 leading-relaxed">
                      {isMy
                        ? 'ကိုယ့်အိမ်မှာ ရှိတဲ့ ဟင်းချက်ပစ္စည်းလေးတွေကို ရွေးထည့်ပြီး ချက်လို့ရမယ့် ဟင်းလျာတွေ ချက်ချင်းရှာဖွေနိုင်မယ့် သီးသန့်စာမျက်နှာပါ။'
                        : 'Open our dedicated kitchen builder to pick what you have at home and get instant recipes.'}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleOpenYourChefPage(false)}
                      className="px-4 py-2.5 rounded-lg bg-[#2C2621] hover:bg-[#3f3730] text-[#FFFFF0] text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <span>{isMy ? 'Your Chef စာမျက်နှာဖွင့်မယ်' : 'Open Your Chef'}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#E5A33B]" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenYourChefPage(true)}
                      className="px-3.5 py-2.5 rounded-lg border border-[#2C2621]/20 bg-white/75 hover:bg-white text-xs font-semibold text-[#2C2621] flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Camera className="w-3.5 h-3.5 text-[#C19A6B]" />
                      <span>{isMy ? 'ဓာတ်ပုံတင်မယ်' : 'Smart Snap'}</span>
                    </button>
                  </div>
                </div>

                {/* Section 2: Healthy Picks */}
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('low-calorie');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="ivory-card rounded-xl p-7 text-left hover:border-[#3F624D]/45 transition-all cursor-pointer group flex flex-col justify-between gap-5"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="ivory-label text-[#3F624D]">02 · Healthy Picks · Under 350 kcal</span>
                      <Salad className="w-4 h-4 text-[#3F624D]" />
                    </div>
                    <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#2C2621] group-hover:text-[#3F624D] transition-colors">
                      {isMy ? 'Healthy Picks · ကယ်လိုရီနည်း ကျန်းမာရေးဟင်းများ' : 'Healthy Picks'}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#2C2621]/65 leading-relaxed">
                      {isMy
                        ? 'ကယ်လိုရီနည်းပြီး ကျန်းမာရေးနဲ့ ညီညွတ်တဲ့ ချဉ်ရည်ဟင်း၊ အသုပ်နဲ့ ငါးပေါင်း ဟင်းလျာလေးတွေကို စုစည်းပေးထားပါတယ်။'
                        : 'Low-calorie, healthy recipes under 350 kcal recommended for balanced meals.'}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-[#3F624D] flex items-center gap-1.5">
                    <span>{isMy ? 'Healthy Picks ကြည့်မယ်' : 'Browse Healthy Picks'}</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </span>
                </button>
              </div>

              {/* Section 3: Classic 10 */}
              <button
                type="button"
                onClick={() => {
                  setActiveTab('templates');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="w-full ivory-card rounded-xl px-6 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 hover:border-[#C19A6B] transition-all cursor-pointer group text-left"
              >
                <div className="space-y-1">
                  <span className="ivory-label">03 · Classic 10 · Minimal Ingredients & Easy</span>
                  <h2 className="font-serif text-lg sm:text-xl font-bold text-[#2C2621]">
                    {isMy
                      ? 'Classic 10 · ပစ္စည်းနည်းနည်းနဲ့ လွယ်ကူအရသာရှိတဲ့ ဟင်း ၁၀ မျိုး'
                      : 'Classic 10 · Easy & Delicious Minimal-Ingredient Dishes'}
                  </h2>
                  <p className="text-xs text-[#2C2621]/65">
                    {isMy
                      ? 'ပါဝင်ပစ္စည်း နည်းနည်းနဲ့ အိမ်မှာ လွယ်လွယ်ကူကူ ချက်စားနိုင်ပြီး အရသာရှိတဲ့ ဟင်းလျာ ၁၀ မျိုး'
                      : '10 comforting home favorites made with simple pantry ingredients.'}
                  </p>
                </div>
                <span className="text-xs font-semibold px-4 py-2 rounded-md bg-[#2C2621] text-[#FFFFF0] flex items-center gap-1.5 shrink-0">
                  <span>{isMy ? 'Classic 10 ကြည့်မယ်' : 'Explore Classic 10'}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#C19A6B] group-hover:translate-x-1 transition-transform" />
                </span>
              </button>
            </section>
          </div>
        )}
      </main>

      {/* Footer — Purely "Your Private Chef" */}
      <footer className="mt-8 border-t border-[#2C2621]/10 bg-[#FFFFF0] py-7 text-center text-xs text-[#2C2621]/55">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 font-serif font-bold text-sm text-[#2C2621]">
            <ChefLogo size="sm" variant="minimal-dark" />
            <span>Your Private Chef</span>
          </div>
          <p className="text-[#2C2621]/55">
            {isMy
              ? '© Your Private Chef — အိမ်လက်ရာ နွေးထွေးမှုကို ကိုယ့်မီးဖိုချောင်ဆီသို့'
              : '© Your Private Chef. All rights reserved.'}
          </p>
        </div>
      </footer>

      {/* Mobile Bottom Navigation Bar */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FFFFF0]/95 backdrop-blur-md border-t border-[#2C2621]/12 px-1 py-1.5 flex items-center justify-around shadow-lg pb-safe">
        <button
          type="button"
          onClick={() => {
            setActiveTab('home');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`flex flex-col items-center justify-center p-1 rounded-lg text-[10px] font-semibold transition-colors min-h-[44px] min-w-[52px] cursor-pointer ${
            activeTab === 'home' ? 'text-[#2C2621] bg-[#C19A6B]/20' : 'text-[#2C2621]/55'
          }`}
        >
          <Home className="w-4 h-4 shrink-0" />
          <span className="mt-0.5">Home</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab('generator');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`flex flex-col items-center justify-center p-1 rounded-lg text-[10px] font-semibold transition-colors min-h-[44px] min-w-[56px] cursor-pointer ${
            activeTab === 'generator' ? 'text-[#2C2621] bg-[#C19A6B]/20' : 'text-[#2C2621]/55'
          }`}
        >
          <Sparkles className="w-4 h-4 shrink-0" />
          <span className="mt-0.5">Your Chef</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab('low-calorie');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`flex flex-col items-center justify-center p-1 rounded-lg text-[10px] font-semibold transition-colors min-h-[44px] min-w-[56px] cursor-pointer ${
            activeTab === 'low-calorie' ? 'text-[#3F624D] bg-[#3F624D]/12' : 'text-[#2C2621]/55'
          }`}
        >
          <Salad className="w-4 h-4 shrink-0" />
          <span className="mt-0.5">Healthy</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab('templates');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`flex flex-col items-center justify-center p-1 rounded-lg text-[10px] font-semibold transition-colors min-h-[44px] min-w-[56px] cursor-pointer ${
            activeTab === 'templates' ? 'text-[#2C2621] bg-[#C19A6B]/20' : 'text-[#2C2621]/55'
          }`}
        >
          <BookOpen className="w-4 h-4 shrink-0" />
          <span className="mt-0.5">Classic 10</span>
        </button>

        <button
          type="button"
          onClick={() => setShowBookmarksModal(true)}
          className="flex flex-col items-center justify-center p-1 rounded-lg text-[10px] font-semibold text-[#2C2621]/55 hover:text-[#2C2621] transition-colors min-h-[44px] min-w-[56px] cursor-pointer relative"
        >
          <div className="relative">
            <Bookmark className="w-4 h-4 shrink-0" />
            {bookmarkedRecipes.length > 0 && (
              <span className="absolute -top-1 -right-2 bg-[#2C2621] text-[#C19A6B] text-[9px] w-3.5 h-3.5 rounded-full flex items-center justify-center font-bold">
                {bookmarkedRecipes.length}
              </span>
            )}
          </div>
          <span className="mt-0.5">{isMy ? 'သိမ်းထား' : 'Saved'}</span>
        </button>
      </div>

      {/* Modals */}
      {selectedRecipeForDetail && (
        <RecipeDetailModal
          recipe={selectedRecipeForDetail}
          language={language}
          onClose={() => setSelectedRecipeForDetail(null)}
          onStartCooking={(r) => {
            setSelectedRecipeForDetail(null);
            setSelectedRecipeForCooking(r);
          }}
          onToggleBookmark={(r) => toggleBookmark(r)}
          isBookmarked={isRecipeBookmarked(selectedRecipeForDetail)}
        />
      )}

      {selectedRecipeForCooking && (
        <CookingModeModal
          recipe={selectedRecipeForCooking}
          language={language}
          onClose={() => setSelectedRecipeForCooking(null)}
        />
      )}

      {showBookmarksModal && (
        <BookmarksView
          language={language}
          bookmarkedRecipes={bookmarkedRecipes}
          onClose={() => setShowBookmarksModal(false)}
          onSelectRecipe={(r) => {
            setShowBookmarksModal(false);
            setSelectedRecipeForDetail(r);
          }}
          onStartCooking={(r) => {
            setShowBookmarksModal(false);
            setSelectedRecipeForCooking(r);
          }}
          onRemoveBookmark={(id) => {
            void handleRemoveBookmark(id);
          }}
        />
      )}
    </div>
  );
}
