import React from 'react';
import {
  ClockIcon,
  FireIcon,
  InformationCircleIcon,
  GlobeAltIcon,
} from '@heroicons/react/24/outline';
import type { DishMetaItem } from './types';

// ─── Icon resolver ────────────────────────────────────────────────────────────

/**
 * Maps the semantic `DishMetaIcon` token to a rendered Heroicon.
 * 'utensils' and 'leaf' use inline SVGs since Heroicons v2 doesn't include them.
 */
const MetaIcon: React.FC<{ icon: DishMetaItem['icon'] }> = ({ icon }) => {
  const cls = 'h-4 w-4 shrink-0 text-[#0040A1]';

  switch (icon) {
    case 'clock':
      return <ClockIcon className={cls} aria-hidden="true" />;

    case 'fire':
      return <FireIcon className={cls} aria-hidden="true" />;

    case 'globe':
      return <GlobeAltIcon className={cls} aria-hidden="true" />;

    case 'info':
      return <InformationCircleIcon className={cls} aria-hidden="true" />;

    // 'utensils' — fork-and-knife SVG (Heroicons doesn't ship this)
    case 'utensils':
      return (
        <svg
          className={cls}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M6 2v6a3 3 0 0 0 3 3v11M15 2v20M15 2a4 4 0 0 1 4 4v3h-4"
          />
        </svg>
      );

    // 'leaf' — simple leaf SVG
    case 'leaf':
      return (
        <svg
          className={cls}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 2C6.477 2 2 6.477 2 12s10 10 10 10S22 17.523 22 12C22 6.477 17.523 2 12 2zM12 22V12M12 12C9 9 4 8 2 12"
          />
        </svg>
      );

    default:
      return <InformationCircleIcon className={cls} aria-hidden="true" />;
  }
};

// ─── Props ────────────────────────────────────────────────────────────────────

interface DishMetaGridProps {
  items: DishMetaItem[];
}

// ─── DishMetaGrid ─────────────────────────────────────────────────────────────
//
// 2-column grid of info cells; each cell:
//
//   ┌──────────────────────┐
//   │ 🍴  PORTION          │
//   │     Appetizer        │
//   │     (2–3 pax)        │
//   └──────────────────────┘
//
// Cells are wrapped in a white rounded card with subtle border.

const DishMetaGrid: React.FC<DishMetaGridProps> = ({ items }) => {
  if (items.length === 0) return null;

  return (
    <div className="mx-4 mt-4 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
      <div className="grid grid-cols-2 divide-x divide-gray-100">
        {items.map((item, index) => (
          <div
            key={item.id}
            className={[
              'flex flex-col gap-1 px-4 py-4',
              // Add top divider for rows after the first
              index >= 2 ? 'border-t border-gray-100' : '',
            ].join(' ')}
          >
            {/* Icon + label row */}
            <div className="flex items-center gap-1.5">
              <MetaIcon icon={item.icon} />
              <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">
                {item.label}
              </span>
            </div>

            {/* Primary value */}
            <span className="text-sm font-bold text-[#1A1C1C]">
              {item.value}
            </span>

            {/* Optional sub-value (second line) */}
            {item.valueSub && (
              <span className="text-sm font-bold text-[#1A1C1C]">
                {item.valueSub}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default DishMetaGrid;
