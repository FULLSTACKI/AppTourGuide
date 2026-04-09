import React from 'react';
import { ArrowRightIcon } from '@heroicons/react/24/solid';

// ─── Props ────────────────────────────────────────────────────────────────────

interface DishActionsProps {
  /** Primary CTA button label, e.g. "VIEW ALL DISHES". */
  ctaLabel: string;
  /** Optional small hint below the CTA button. */
  ctaHint?: string;
  /** Called when the user taps the CTA button. */
  onViewAllDishes: () => void;
}

// ─── DishActions ──────────────────────────────────────────────────────────────
//
// Full-width orange CTA button with optional sub-hint text:
//
//  ┌────────────────────────────────────────┐
//  │  VIEW ALL DISHES   →                   │  ← orange rounded button
//  └────────────────────────────────────────┘
//   Looking for something else? Tap to explore the full menu.

const DishActions: React.FC<DishActionsProps> = ({
  ctaLabel,
  ctaHint,
  onViewAllDishes,
}) => (
  <div className="px-4 pt-5 pb-2">
    {/* ── Primary CTA button ────────────────────────────────────────────── */}
    <button
      type="button"
      onClick={onViewAllDishes}
      aria-label={ctaLabel}
      className="flex w-full items-center justify-center gap-2 rounded-2xl
                 bg-[#FE6A34] py-4 shadow-lg shadow-[rgba(254,106,52,0.3)]
                 transition-all hover:bg-[#e85e2a] active:scale-[0.98]"
    >
      <span className="text-sm font-extrabold uppercase tracking-widest text-white">
        {ctaLabel}
      </span>
      <ArrowRightIcon className="h-4 w-4 text-white" aria-hidden="true" />
    </button>

    {/* ── Sub-hint text ──────────────────────────────────────────────────── */}
    {ctaHint && (
      <p className="mt-3 text-center text-xs leading-relaxed text-gray-400">
        {ctaHint}
      </p>
    )}
  </div>
);

export default DishActions;
