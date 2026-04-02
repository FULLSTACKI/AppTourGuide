import React, { useState } from 'react';
import { LANGUAGES } from '../../types/tourUi';
import type { LanguageOption } from '../../types/tourUi';

// ─── Props ────────────────────────────────────────────────────────────────────

export interface WelcomeOnboardingProps {
  /** Currently selected language code, e.g. "en" | "vi". */
  selectedLang: string;
  /** Called when the user taps a different language. */
  onLanguageChange: (code: string) => void;
  /** Called when the user taps "Start My Journey". */
  onStart: () => void;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const HERO_BG =
  'https://images.unsplash.com/photo-1559592413-7cec4d0cbb28?auto=format&fit=crop&w=800&q=80';

// ─── WelcomeOnboarding ────────────────────────────────────────────────────────

const WelcomeOnboarding: React.FC<WelcomeOnboardingProps> = ({
  selectedLang,
  onLanguageChange,
  onStart,
}) => {
  const [showLangPicker, setShowLangPicker] = useState(false);

  const activeLang: LanguageOption =
    LANGUAGES.find(l => l.code === selectedLang) ?? LANGUAGES[0];
  const otherLangs = LANGUAGES.filter(l => l.code !== selectedLang);

  return (
    <div className="fixed inset-0 z-[2000] flex flex-col overflow-hidden bg-[#0040a1]">
      {/* ── Background hero image ──────────────────────────────────────── */}
      <div className="absolute inset-0">
        <img
          src={HERO_BG}
          alt="Da Nang landmark"
          className="h-full w-full object-cover"
        />
        {/* Ocean-blue gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-[rgba(0,64,161,0.4)] via-[rgba(0,64,161,0.2)] to-[rgba(0,64,161,0.9)]" />
      </div>

      {/* Top vignette */}
      <div className="absolute left-0 top-0 h-32 w-full bg-gradient-to-b from-black/40 to-transparent" />

      {/* ── Main content ──────────────────────────────────────────────── */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-between px-8 pb-16 pt-20">

        {/* ── Brand header ──────────────────────────────────────────── */}
        <header className="flex flex-col items-center animate-fade-in-up">
          <h1 className="font-serif-display text-4xl font-bold text-white text-center drop-shadow-[0_4px_4px_rgba(0,0,0,0.25)]">
            Welcome, babe!
          </h1>
          <p className="mt-2 max-w-[280px] text-center text-base font-medium leading-6 tracking-wide text-[#ccd8ff]">
            Forget the language barrier. Let us tell you the story behind every
            dish and guide you through the streets like a true local.
          </p>
        </header>

        {/* ── Language selector ─────────────────────────────────────── */}
        <section
          className="w-full max-w-sm animate-fade-in-up-delay-1"
          aria-label="Language selection"
        >
          <p className="mb-3 ml-1 text-sm font-semibold uppercase tracking-[0.1em] text-white/80">
            Select Your Language
          </p>

          {/* Active language card (toggle picker) */}
          <button
            type="button"
            onClick={() => setShowLangPicker(prev => !prev)}
            className="flex h-[72px] w-full items-center justify-between rounded-2xl
                       border border-white/20 bg-white/10 px-6 backdrop-blur-xl
                       transition-all active:scale-[0.98]"
            aria-haspopup="listbox"
            aria-controls="lang-listbox"
          >
            <span className="flex items-center gap-4">
              <span className="text-3xl" role="img" aria-label={activeLang.englishName}>
                {activeLang.flag}
              </span>
              <span className="flex flex-col items-start text-left">
                <span className="text-xl font-bold text-white">
                  {activeLang.nativeName} – {activeLang.englishName}
                </span>
                <span className="text-sm font-normal text-white/60">
                  Current Selection
                </span>
              </span>
            </span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2.5}
              stroke="currentColor"
              className={`h-4 w-4 text-white/70 transition-transform duration-200 ${
                showLangPicker ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
            </svg>
          </button>

          {/* Alternate language options */}
          <div
            id="lang-listbox"
            className={`mt-4 flex flex-col gap-3 overflow-hidden transition-all duration-300 ${
              showLangPicker ? 'max-h-[400px] opacity-100' : 'max-h-0 opacity-0'
            }`}
            role="listbox"
            aria-label="Available languages"
          >
            {otherLangs.map(lang => (
              <button
                key={lang.code}
                type="button"
                role="option"
                aria-selected="false"
                onClick={() => {
                  onLanguageChange(lang.code);
                  setShowLangPicker(false);
                }}
                className="flex h-16 w-full items-center justify-between rounded-2xl
                           border border-white/10 bg-white/5 px-6 backdrop-blur-md
                           transition-all hover:bg-white/10 active:scale-[0.98]"
              >
                <span className="flex items-center gap-4">
                  <span className="text-2xl opacity-70" role="img" aria-label={lang.englishName}>
                    {lang.flag}
                  </span>
                  <span className="text-lg font-semibold text-white/80">
                    {lang.nativeName}
                  </span>
                </span>
                <span className="text-xs font-bold uppercase tracking-widest text-white/40">
                  Switch
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* ── CTA ───────────────────────────────────────────────────── */}
        <div className="flex w-full max-w-md flex-col items-center gap-6 animate-fade-in-up-delay-2">
          <p className="text-center text-base font-medium leading-6 tracking-wide text-white/30">
            Touch the culture, taste the soul.
            <br />
            Language is no longer a barrier.
          </p>

          <button
            type="button"
            onClick={onStart}
            className="flex h-[72px] w-full items-center justify-center gap-3 rounded-2xl
                       bg-[#fe6a34] text-xl font-extrabold tracking-tight text-white
                       shadow-[0_8px_32px_rgba(254,106,52,0.3)]
                       transition-all hover:brightness-110 active:scale-95"
          >
            Start My Journey
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={3}
              stroke="currentColor"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
            </svg>
          </button>

          <p className="text-center text-sm font-medium text-white/50">
            By starting, you agree to our{' '}
            <span className="text-white underline decoration-white/30 underline-offset-2">
              Terms of Service
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default WelcomeOnboarding;
