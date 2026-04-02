import React from 'react';
import type { NavbarProps } from './explorationMap.types';

const Navbar: React.FC<NavbarProps> = ({
  selectedLang,
  onLanguageChange,
  onBack,
  title = 'Explore',
}) => {
  return (
    <header className="relative z-20 flex h-14 w-full items-center justify-between bg-white/90 px-4 shadow-sm backdrop-blur-sm">
      {/* Left – back button */}
      <button
        type="button"
        onClick={onBack}
        className="flex h-9 w-9 items-center justify-center rounded-full text-gray-600 transition hover:bg-gray-100 active:scale-95"
        aria-label="Go back"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={2}
          stroke="currentColor"
          className="h-5 w-5"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
        </svg>
      </button>

      {/* Centre – title */}
      <span className="font-sans text-sm font-semibold tracking-wide text-gray-800">
        {title}
      </span>

      {/* Right – language badge (placeholder) */}
      <button
        type="button"
        onClick={() => {
          // Phase 2: open a proper language picker
          const codes = ['en', 'vi', 'ja', 'ko', 'zh'];
          const idx = codes.indexOf(selectedLang);
          onLanguageChange(codes[(idx + 1) % codes.length]);
        }}
        className="flex h-9 min-w-[2.25rem] items-center justify-center rounded-full bg-blue-50 px-2 text-xs font-bold uppercase text-blue-700 transition hover:bg-blue-100 active:scale-95"
        aria-label="Change language"
      >
        {selectedLang}
      </button>
    </header>
  );
};

export default Navbar;
