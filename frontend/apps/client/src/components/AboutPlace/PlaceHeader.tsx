import React from 'react';
import { StarIcon } from '@heroicons/react/24/solid';
import {
  ArrowLeftIcon,
  ShareIcon,
  HeartIcon,
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';

// ─── Props ────────────────────────────────────────────────────────────────────

interface PlaceHeaderProps {
  name: string;
  district: string;
  category: string;
  rating: number;
  isFavorite?: boolean;
  onBack: () => void;
  onShare: () => void;
  onFavorite: () => void;
}

// ─── PlaceHeader ──────────────────────────────────────────────────────────────
//
// Layout:
//
//  ← (back)          Place Title          (share) (heart)
//  Ốc Đêm Vĩnh Khánh        [★ 4.8]  (orange pill)
//  District 4 • Seafood Street

const PlaceHeader: React.FC<PlaceHeaderProps> = ({
  name,
  district,
  category,
  rating,
  isFavorite = false,
  onBack,
  onShare,
  onFavorite,
}) => (
  <div className="px-4 pt-4 pb-2">

    {/* ── Top action row: back · title · share/heart ────────────────────── */}
    <div className="mb-3 flex items-center justify-between">
      <button
        type="button"
        onClick={onBack}
        aria-label="Go back"
        className="flex h-9 w-9 items-center justify-center rounded-full
                   text-gray-600 transition-colors hover:bg-gray-100 active:scale-90"
      >
        <ArrowLeftIcon className="h-5 w-5" aria-hidden="true" />
      </button>

      {/* Centred title (truncated to one line) */}
      <span className="flex-1 truncate px-3 text-center text-sm font-semibold text-[#1A1C1C]">
        {name}
      </span>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={onShare}
          aria-label="Share this place"
          className="flex h-9 w-9 items-center justify-center rounded-full
                     text-gray-600 transition-colors hover:bg-gray-100 active:scale-90"
        >
          <ShareIcon className="h-5 w-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onFavorite}
          aria-label={isFavorite ? 'Remove from favourites' : 'Add to favourites'}
          className="flex h-9 w-9 items-center justify-center rounded-full
                     transition-colors hover:bg-gray-100 active:scale-90"
        >
          {isFavorite ? (
            <HeartSolidIcon className="h-5 w-5 text-red-500" aria-hidden="true" />
          ) : (
            <HeartIcon className="h-5 w-5 text-gray-600" aria-hidden="true" />
          )}
        </button>
      </div>
    </div>

    {/* ── Place name + rating pill ─────────────────────────────────────── */}
    <div className="flex items-start justify-between gap-3">
      {/* Name — large, bold, blue */}
      <h1 className="flex-1 text-2xl font-extrabold leading-tight text-[#0040A1]">
        {name}
      </h1>

      {/* Rating chip — orange background */}
      <div
        className="mt-1 flex shrink-0 items-center gap-1 rounded-xl
                   bg-[#FE6A34] px-3 py-1.5"
        aria-label={`Rating: ${rating.toFixed(1)} stars`}
      >
        <StarIcon className="h-3.5 w-3.5 text-white" aria-hidden="true" />
        <span className="text-sm font-bold text-white">{rating.toFixed(1)}</span>
      </div>
    </div>

    {/* ── Subtitle: District • Category ────────────────────────────────── */}
    <p className="mt-1 text-sm text-[#424654]">
      {district}
      {category && (
        <>
          <span className="mx-1.5 text-gray-400">•</span>
          {category}
        </>
      )}
    </p>
  </div>
);

export default PlaceHeader;
