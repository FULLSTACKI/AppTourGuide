import React from 'react';
import type { DishTranslationEntry } from './types';

// ─── Props ────────────────────────────────────────────────────────────────────

interface DishTranslationsProps {
  translations: DishTranslationEntry[];
}

// ─── DishTranslations ─────────────────────────────────────────────────────────
//
// White rounded card showing each translated name, stacked vertically:
//
//  ┌────────────────────────────────────────────┐
//  │  KOREAN                                    │
//  │  버터 갈릭 달팽이 볶음   (dark, bold, large) │
//  │                                            │
//  │  ENGLISH                                   │
//  │  Stir-fried Sweet Snails… (blue, bold)     │
//  └────────────────────────────────────────────┘
//
// Entries are separated by a thin divider.

const DishTranslations: React.FC<DishTranslationsProps> = ({ translations }) => {
  if (translations.length === 0) return null;

  return (
    <div className="mx-4 mt-4 overflow-hidden rounded-2xl bg-white shadow-sm">
      {translations.map((entry, index) => (
        <div key={entry.languageCode}>
          {/* Divider between entries */}
          {index > 0 && <div className="mx-4 h-px bg-gray-100" />}

          <div className="px-4 py-4">
            {/* Language code label — small gray all-caps */}
            <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-gray-400">
              {entry.languageLabel}
            </p>

            {/* Translated name — large bold, blue if accented else dark */}
            <p
              className={[
                'text-xl font-extrabold leading-snug',
                entry.isAccented ? 'text-[#0040A1]' : 'text-[#1A1C1C]',
              ].join(' ')}
            >
              {entry.name}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default DishTranslations;
