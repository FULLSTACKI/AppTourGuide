import React from 'react';
import { LANGUAGES } from '../../types/tourUi';

// ─── Props ────────────────────────────────────────────────────────────────────

export interface MapLanguageSelectorProps {
  /** Currently active language code, e.g. "en" | "vi". */
  lang: string;
  /** Called when the user picks a different language. */
  onChange: (lang: string) => void;
}

// ─── MapLanguageSelector ──────────────────────────────────────────────────────

/**
 * Compact language dropdown floated over the top-right corner of the map.
 * Shows the active language flag as a prefix icon.
 */
const MapLanguageSelector: React.FC<MapLanguageSelectorProps> = ({ lang, onChange }) => {
  const activeLang = LANGUAGES.find(l => l.code === lang) ?? LANGUAGES[0];

  return (
    <div className="absolute right-4 top-4 z-[1000]">
      <div className="relative">
        <select
          value={lang}
          onChange={e => onChange(e.target.value)}
          title="Select language"
          aria-label="Select guide language"
          className="appearance-none rounded-xl bg-white/90 py-2.5 pl-10 pr-8 text-sm
                     font-semibold shadow-lg backdrop-blur-sm outline-none
                     transition-colors hover:bg-white"
        >
          {LANGUAGES.map(l => (
            <option key={l.code} value={l.code}>
              {l.flag} {l.nativeName}
            </option>
          ))}
        </select>

        {/* Flag prefix icon */}
        <span
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-lg"
          aria-hidden="true"
        >
          {activeLang.flag}
        </span>

        {/* Chevron */}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={2}
          stroke="currentColor"
          className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-500"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
        </svg>
      </div>
    </div>
  );
};

export default MapLanguageSelector;
