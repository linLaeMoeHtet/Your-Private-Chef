import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  ChevronLeft,
  ChevronRight,
  Clock,
  ChefHat,
  Sparkles,
  PartyPopper,
} from 'lucide-react';
import { Recipe, SupportedLanguage } from '../types';
import { playKitchenChime } from '../utils/audio';
import { getUIText } from '../utils/translations';
import {
  getLocaleLabel,
  getLocalizedRecipeChefTips,
  getLocalizedRecipeTitle,
  getLocalizedStep,
  getSpeechLanguageBcp47,
} from '../utils/recipeLocale';

interface CookingModeModalProps {
  recipe: Recipe | null;
  language: SupportedLanguage;
  onClose: () => void;
}

export const CookingModeModal: React.FC<CookingModeModalProps> = ({
  recipe,
  language,
  onClose,
}) => {
  if (!recipe) return null;

  const steps = recipe.steps || [];

  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  // Timer State for current step
  const [timerSeconds, setTimerSeconds] = useState<number>(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timerFinished, setTimerFinished] = useState(false);
  const timerIntervalRef = useRef<any>(null);

  // Speech synthesis state
  const [isSpeaking, setIsSpeaking] = useState(false);

  const currentStep = steps[currentStepIndex];
  const localizedCurrentStep = currentStep
    ? getLocalizedStep(currentStep, language, recipe)
    : { title: '', instruction: '', tip: '' };
  const localizedTitle = getLocalizedRecipeTitle(recipe, language);
  const localizedChefTips = getLocalizedRecipeChefTips(recipe, language);

  // Initialize or reset timer whenever step changes
  useEffect(() => {
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    setIsTimerRunning(false);
    setTimerFinished(false);

    if (currentStep?.timerMinutes && currentStep.timerMinutes > 0) {
      setTimerSeconds(currentStep.timerMinutes * 60);
    } else {
      setTimerSeconds(0);
    }

    // Cancel active speech when switching steps
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, [currentStepIndex, currentStep]);

  // Handle countdown interval
  useEffect(() => {
    if (isTimerRunning && timerSeconds > 0) {
      timerIntervalRef.current = setInterval(() => {
        setTimerSeconds((prev) => {
          if (prev <= 1) {
            clearInterval(timerIntervalRef.current);
            setIsTimerRunning(false);
            setTimerFinished(true);
            playKitchenChime();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    }

    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [isTimerRunning, timerSeconds]);

  // Toggle timer
  const toggleTimer = () => {
    if (timerFinished && timerSeconds === 0) {
      if (currentStep?.timerMinutes) {
        setTimerSeconds(currentStep.timerMinutes * 60);
        setTimerFinished(false);
        setIsTimerRunning(true);
      }
      return;
    }
    setIsTimerRunning(!isTimerRunning);
  };

  const resetTimer = () => {
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    setIsTimerRunning(false);
    setTimerFinished(false);
    if (currentStep?.timerMinutes) {
      setTimerSeconds(currentStep.timerMinutes * 60);
    } else {
      setTimerSeconds(0);
    }
  };

  const addMinuteToTimer = () => {
    setTimerSeconds((prev) => prev + 60);
    setTimerFinished(false);
  };

  // Format MM:SS
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(remainingSecs).padStart(2, '0')}`;
  };

  // Text to speech
  const handleSpeak = () => {
    if (!('speechSynthesis' in window)) {
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const textToRead = `${localizedCurrentStep.title}. ${localizedCurrentStep.instruction}. ${
      localizedCurrentStep.tip
        ? `${getLocaleLabel('chefNoteLabel', language)}: ${localizedCurrentStep.tip}`
        : ''
    }`;

    const utterance = new SpeechSynthesisUtterance(textToRead);
    const bcp47 = getSpeechLanguageBcp47(language);
    utterance.lang = bcp47;
    utterance.rate = 0.95;

    const voices = window.speechSynthesis.getVoices();
    const langPrefix = language;
    const matchedVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith(bcp47.toLowerCase())) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  // Navigation
  const handleNext = () => {
    if (currentStepIndex < steps.length - 1) {
      setCurrentStepIndex((prev) => prev + 1);
    } else {
      setIsFinished(true);
      playKitchenChime();
    }
  };

  const handlePrev = () => {
    if (isFinished) {
      setIsFinished(false);
      return;
    }
    if (currentStepIndex > 0) {
      setCurrentStepIndex((prev) => prev - 1);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#1B1714]/98 backdrop-blur-md flex flex-col text-[#FFFFF0] animate-in fade-in duration-200">
      {/* Top Navbar */}
      <div className="p-3 sm:p-5 border-b border-white/10 flex items-center justify-between bg-[#2C2621] shrink-0">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 pr-2">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-[#C19A6B] flex items-center justify-center text-[#2C2621] shrink-0">
            <ChefHat className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-mono text-[#C19A6B] uppercase tracking-wider">
              Your Private Chef · {getLocaleLabel('cookingModeBadge', language)}
            </div>
            <h2 className="text-sm sm:text-lg font-serif font-bold text-[#FFFFF0] truncate max-w-[200px] xs:max-w-xs sm:max-w-md">
              {localizedTitle}
            </h2>
          </div>
        </div>

        <button
          onClick={onClose}
          className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-[#FFFFF0]/80 hover:text-[#FFFFF0] transition-colors cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
          title={getUIText('close', language)}
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-6 lg:p-8 flex items-start sm:items-center justify-center">
        <div className="max-w-3xl w-full my-auto py-2">
          {!isFinished ? (
            <div className="space-y-4 sm:space-y-6">
              {/* Progress Indicator */}
              <div className="space-y-1.5 sm:space-y-2">
                <div className="flex items-center justify-between text-xs sm:text-sm font-mono text-[#FFFFF0]/60 tabular-nums">
                  <span>
                    {getUIText('step', language)} {currentStepIndex + 1} / {steps.length}
                  </span>
                  <span>
                    {Math.round(((currentStepIndex + 1) / steps.length) * 100)}% {getLocaleLabel('completedLabel', language)}
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-[#C19A6B] transition-all duration-300"
                    style={{
                      width: `${((currentStepIndex + 1) / steps.length) * 100}%`,
                    }}
                  />
                </div>
              </div>

              {/* Current Step Card */}
              <div className="bg-stone-900/90 rounded-2xl sm:rounded-3xl p-4 sm:p-7 lg:p-8 border border-stone-800 shadow-2xl relative">
                {/* Voice Read aloud button */}
                <button
                  type="button"
                  onClick={handleSpeak}
                  className={`absolute top-3.5 right-3.5 sm:top-6 sm:right-6 p-2 sm:p-2.5 rounded-xl sm:rounded-2xl border transition-all cursor-pointer min-h-[38px] min-w-[38px] flex items-center justify-center ${
                    isSpeaking
                      ? 'bg-amber-600 text-white border-amber-500 animate-pulse'
                      : 'bg-stone-800 text-stone-300 border-stone-700 hover:bg-stone-700'
                  }`}
                  title={isSpeaking ? 'Stop speaking' : 'Read instruction aloud'}
                >
                  {isSpeaking ? <VolumeX className="w-4 h-4 sm:w-5 sm:h-5" /> : <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" />}
                </button>

                <div className="pr-10 sm:pr-14">
                  <span className="inline-block px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-md text-xs font-mono font-semibold bg-amber-900/60 text-amber-300 border border-amber-700 mb-2 sm:mb-3">
                    {getUIText('step', language)} {currentStep?.stepNumber}
                  </span>
                  <h3 className="font-serif text-lg sm:text-2xl font-bold text-white leading-snug">
                    {localizedCurrentStep.title}
                  </h3>
                </div>

                <div className="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-stone-800">
                  <p className="text-stone-200 text-sm sm:text-lg lg:text-xl leading-[1.75] sm:leading-[1.85]">
                    {localizedCurrentStep.instruction}
                  </p>
                </div>

                {localizedCurrentStep.tip && (
                  <div className="mt-3 sm:mt-5 p-3 sm:p-3.5 rounded-xl sm:rounded-2xl bg-amber-950/40 border border-amber-800/80 text-amber-200 text-xs sm:text-sm flex items-start gap-2">
                    <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="font-bold">{getLocaleLabel('chefNoteLabel', language)}:</strong>{' '}
                      {localizedCurrentStep.tip}
                    </div>
                  </div>
                )}
              </div>

              {/* Kitchen Countdown Timer */}
              {(currentStep?.timerMinutes || timerSeconds > 0) && (
                <div
                  className={`rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 border transition-all ${
                    timerFinished
                      ? 'bg-emerald-950/60 border-emerald-600'
                      : isTimerRunning
                      ? 'bg-amber-950/40 border-amber-600/80'
                      : 'bg-stone-900/80 border-stone-800'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl flex items-center justify-center shrink-0 ${
                          timerFinished
                            ? 'bg-emerald-600 text-white'
                            : isTimerRunning
                            ? 'bg-amber-600 text-white animate-pulse'
                            : 'bg-stone-800 text-stone-400'
                        }`}
                      >
                        <Clock className="w-5 h-5 sm:w-6 sm:h-6" />
                      </div>
                      <div>
                        <span className="text-[11px] sm:text-xs text-stone-400 block font-semibold">
                          {getLocaleLabel('kitchenTimer', language)}
                        </span>
                        <span
                          className={`text-2xl sm:text-4xl font-mono font-bold tracking-wider tabular-nums ${
                            timerFinished
                              ? 'text-emerald-400'
                              : isTimerRunning
                              ? 'text-amber-400'
                              : 'text-white'
                          }`}
                        >
                          {formatTime(timerSeconds)}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-2 w-full sm:w-auto">
                      <button
                        type="button"
                        onClick={toggleTimer}
                        className={`flex-1 sm:flex-initial py-2 px-4 rounded-xl sm:rounded-2xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-transform active:scale-95 cursor-pointer min-h-[42px] ${
                          timerFinished
                            ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                            : isTimerRunning
                            ? 'bg-stone-800 hover:bg-stone-700 text-amber-300 border border-stone-700'
                            : 'bg-amber-600 hover:bg-amber-700 text-white shadow-lg shadow-amber-600/20'
                        }`}
                      >
                        {isTimerRunning ? (
                          <>
                            <Pause className="w-4 h-4 fill-current shrink-0" />
                            <span>{getUIText('pauseTimer', language)}</span>
                          </>
                        ) : timerFinished ? (
                          <>
                            <RotateCcw className="w-4 h-4 shrink-0" />
                            <span>{getUIText('resetTimer', language)}</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-4 h-4 fill-current shrink-0" />
                            <span>{getUIText('startTimer', language)}</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={addMinuteToTimer}
                        className="py-2 px-3 rounded-xl sm:rounded-2xl bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs font-semibold border border-stone-700 cursor-pointer min-h-[42px]"
                        title="Add 1 minute"
                      >
                        +1 {getUIText('minutes', language)}
                      </button>

                      <button
                        type="button"
                        onClick={resetTimer}
                        className="p-2 rounded-xl sm:rounded-2xl bg-stone-800 hover:bg-stone-700 text-stone-400 hover:text-white border border-stone-700 cursor-pointer min-h-[42px] min-w-[42px] flex items-center justify-center"
                        title={getUIText('resetTimer', language)}
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {timerFinished && (
                    <div className="mt-2 text-center text-xs font-bold text-emerald-400 animate-pulse">
                      🔔 {getLocaleLabel('timeIsUpNext', language)}
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            /* Celebration Screen when finished! */
            <div className="bg-stone-900 rounded-2xl sm:rounded-3xl p-6 sm:p-10 border border-amber-600/60 shadow-2xl text-center space-y-5">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-tr from-amber-600 to-orange-500 mx-auto flex items-center justify-center text-white shadow-xl shadow-orange-600/30">
                <PartyPopper className="w-8 h-8 sm:w-10 sm:h-10 animate-bounce" />
              </div>

              <div>
                <span className="text-amber-400 font-bold text-xs uppercase tracking-widest block mb-1">
                  {getLocaleLabel('congrats', language)}
                </span>
                <h3 className="font-serif text-xl sm:text-3xl font-bold text-white">
                  {getLocaleLabel('cookingCompleted', language)}
                </h3>
                <p className="text-stone-300 text-xs sm:text-base mt-2 max-w-md mx-auto leading-relaxed">
                  {localizedTitle}
                </p>
              </div>

              {localizedChefTips && (
                <div className="p-3.5 sm:p-4 rounded-2xl bg-amber-950/40 border border-amber-800 text-left text-xs sm:text-sm text-amber-200">
                  <div className="font-bold mb-1 flex items-center gap-1.5 text-amber-400">
                    <Sparkles className="w-4 h-4 shrink-0" />
                    <span>{getLocaleLabel('servingRecommendation', language)}:</span>
                  </div>
                  <p className="leading-relaxed">{localizedChefTips}</p>
                </div>
              )}

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsFinished(false);
                    setCurrentStepIndex(0);
                  }}
                  className="w-full sm:w-auto py-2.5 sm:py-3 px-5 rounded-2xl bg-stone-800 hover:bg-stone-700 text-stone-200 font-bold text-xs sm:text-sm cursor-pointer min-h-[44px]"
                >
                  {getLocaleLabel('reviewFromStart', language)}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full sm:w-auto py-2.5 sm:py-3 px-6 rounded-2xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white font-bold text-xs sm:text-sm shadow-lg shadow-orange-600/30 cursor-pointer min-h-[44px]"
                >
                  {getLocaleLabel('exitToRecipes', language)}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Sticky Step Navigation Controls */}
      {!isFinished && (
        <div className="p-3 sm:p-5 border-t border-stone-800 bg-stone-900/90 flex items-center justify-between gap-2.5 shrink-0 pb-safe">
          <button
            type="button"
            onClick={handlePrev}
            disabled={currentStepIndex === 0}
            className="py-2.5 sm:py-3 px-3 sm:px-5 rounded-2xl bg-stone-800 hover:bg-stone-700 disabled:opacity-30 text-stone-200 font-bold text-xs sm:text-sm flex items-center gap-1.5 transition-colors disabled:cursor-not-allowed min-h-[44px] cursor-pointer"
            aria-label="Previous step"
          >
            <ChevronLeft className="w-5 h-5 shrink-0" />
            <span className="hidden sm:inline">{getUIText('prevStep', language)}</span>
          </button>

          <div className="text-center">
            <span className="text-xs text-stone-400 block font-bold">
              {currentStepIndex + 1} / {steps.length}
            </span>
          </div>

          <button
            type="button"
            onClick={handleNext}
            className="py-2.5 sm:py-3 px-4 sm:px-6 rounded-2xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white font-black text-xs sm:text-sm flex items-center gap-1.5 shadow-lg shadow-orange-600/30 active:scale-95 transition-all min-h-[44px] cursor-pointer"
          >
            <span>
              {currentStepIndex === steps.length - 1
                ? getUIText('finishCooking', language)
                : getUIText('nextStep', language)}
            </span>
            <ChevronRight className="w-5 h-5 shrink-0" />
          </button>
        </div>
      )}
    </div>
  );
};
