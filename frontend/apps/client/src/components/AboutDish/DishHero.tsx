import React from 'react';
import {
  ArrowLeftIcon,
  ShareIcon,
  HeartIcon,
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';
import type { DietaryTag } from './types';

// ─── Props ────────────────────────────────────────────────────────────────────

interface DishHeroProps {
  /** Hero photo URL. */
  imageUrl: string;
  /** Accessible alt text. */
  imageAlt: string;
  /** Original Vietnamese dish name — bold white overlay at the bottom. */
  originalName: string;
  /** Dietary / allergen tag pills shown above the name. */
  dietaryTags: DietaryTag[];
  isFavorite?: boolean;
  onBack: () => void;
  onShare: () => void;
  onFavorite: () => void;
}

// ─── Dietary pill colour map ──────────────────────────────────────────────────

const TAG_CLASSES: Record<DietaryTag['variant'], string> = {
  warning: 'bg-[#FE6A34]/90 text-white',
  safe:    'bg-[#0040A1]/90 text-white',
  neutral: 'bg-black/50 text-white',
};

// ─── DishHero ─────────────────────────────────────────────────────────────────
//
// Full-bleed hero image with three layers:
//
//   [← Back]  Dish Name (truncated)  [Share] [Heart]   ← frosted top bar
//   ┌─────────────────────────────────────────────────┐
//   │              hero photo                         │
//   │                                                 │
//   │  [🌶 Spicy] [✓ Gluten-Free]                     │  ← dietary pills
//   │  Ốc hương xào bơ tỏi                            │  ← original name
//   └─────────────────────────────────────────────────┘

const DishHero: React.FC<DishHeroProps> = ({
  imageUrl,
  imageAlt,
  originalName,
  dietaryTags,
  isFavorite = false,
  onBack,
  onShare,
  onFavorite,
}) => (
  <div className="relative w-full overflow-hidden bg-[#1A1C1C]">

    {/* ── Hero image ────────────────────────────────────────────────────── */}
    {imageUrl ? (
      <img
        src={imageUrl}
        alt={imageAlt}
        className="h-64 w-full object-cover"
      />
    ) : (
      <div className="h-64 w-full bg-gradient-to-br from-[#FE6A34] to-[#AB3500] flex items-center justify-center">
        <span className="text-6xl">🍽️</span>
      </div>
    )}

    {/* Two stacked gradient layers: top-down dark veil for nav + bottom-up for text */}
    {/* Top layer: covers the nav bar area */}
    <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/50 to-transparent" />
    {/* Bottom layer: ensures the name and pills are legible */}
    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-black/70 to-transparent" />

    {/* ── Top navigation bar ────────────────────────────────────────────── */}
    <div className="absolute inset-x-0 top-0 flex items-center justify-between px-3 pt-4 pb-2">
      {/* Back button */}
      <button
        type="button"
        onClick={onBack}
        aria-label="Go back"
        className="flex h-9 w-9 items-center justify-center rounded-full
                   bg-black/30 text-white backdrop-blur-sm
                   transition-colors hover:bg-black/50 active:scale-90"
      >
        <ArrowLeftIcon className="h-5 w-5" aria-hidden="true" />
      </button>

      {/* Centred dish name — single line, truncated */}
      <span className="flex-1 truncate px-3 text-center text-sm font-semibold text-white drop-shadow">
        {originalName}
      </span>

      {/* Right action icons */}
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={onShare}
          aria-label="Share this dish"
          className="flex h-9 w-9 items-center justify-center rounded-full
                     bg-black/30 text-white backdrop-blur-sm
                     transition-colors hover:bg-black/50 active:scale-90"
        >
          <ShareIcon className="h-5 w-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onFavorite}
          aria-label={isFavorite ? 'Remove from favourites' : 'Save to favourites'}
          className="flex h-9 w-9 items-center justify-center rounded-full
                     bg-black/30 backdrop-blur-sm
                     transition-colors hover:bg-black/50 active:scale-90"
        >
          {isFavorite ? (
            <HeartSolidIcon className="h-5 w-5 text-red-400" aria-hidden="true" />
          ) : (
            <HeartIcon className="h-5 w-5 text-white" aria-hidden="true" />
          )}
        </button>
      </div>
    </div>

    {/* ── Dietary tag pills + original name (bottom overlay) ─────────────── */}
    <div className="absolute inset-x-0 bottom-0 px-4 pb-4">
      {/* Dietary pills */}
      {dietaryTags.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-2">
          {dietaryTags.map(tag => (
            <span
              key={tag.id}
              className={[
                'flex items-center gap-1 rounded-full px-3 py-1',
                'text-xs font-semibold backdrop-blur-sm',
                TAG_CLASSES[tag.variant],
              ].join(' ')}
            >
              {tag.icon && <span aria-hidden="true">{tag.icon}</span>}
              {tag.label}
            </span>
          ))}
        </div>
      )}

      {/* Original Vietnamese name */}
      <h1 className="text-xl font-extrabold leading-tight text-white drop-shadow-md">
        {originalName}
      </h1>
    </div>
  </div>
);

export default DishHero;
