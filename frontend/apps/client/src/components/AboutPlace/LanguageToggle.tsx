import React from 'react';
import type { LanguageOption } from './AboutPlaceProps';

// ─── Props ────────────────────────────────────────────────────────────────────

interface LanguageToggleProps {
  /** Available language options. */
  options: LanguageOption[];
  /** The currently active language code. */
  selectedCode: string;
  /** Called when the user taps a different language pill. */
  onSelect: (code: string) => void;
}

// ─── LanguageToggle ───────────────────────────────────────────────────────────
//
// Pill-style tab switcher:
//
//  ┌────────────────────────────────────────┐
//  │  [ English ]     Tiếng Việt            │
//  └────────────────────────────────────────┘
//
// The active pill has a solid blue fill; inactive pills are plain gray bg.
// Stateless — active state is driven entirely by props.

const LanguageToggle: React.FC<LanguageToggleProps> = ({
  options,
  selectedCode,
  onSelect,
}) => {
  if (options.length === 0) return null;

  return (
    <div className="mx-4 mt-5 mb-2 flex items-center gap-2 rounded-full bg-gray-100 p-1">
      {options.map(option => {
        const isActive = option.code === selectedCode;
        return (
          <button
            key={option.code}
            type="button"
            onClick={() => onSelect(option.code)}
            aria-pressed={isActive}
            aria-label={`Switch language to ${option.label}`}
            className={[
              'flex-1 rounded-full py-2.5 text-sm font-semibold transition-all',
              'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0040A1]',
              isActive
                ? 'bg-[#0040A1] text-white shadow-sm'
                : 'text-[#424654] hover:text-[#1A1C1C]',
            ].join(' ')}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
};

export default LanguageToggle;
