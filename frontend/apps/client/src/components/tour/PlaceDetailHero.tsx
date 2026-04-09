import React from 'react';
import { SpeakerWaveIcon } from '@heroicons/react/24/solid';
import { ArrowRightIcon } from '@heroicons/react/24/outline';
import type { PlaceDto } from '../../types/tour';

// ─── Props ────────────────────────────────────────────────────────────────────

export interface PlaceDetailHeroProps {
  place: PlaceDto;
  lang: string;

  onViewAboutPlace?: () => void;
}

// ─── PlaceDetailHero ──────────────────────────────────────────────────────────
//
// Full-bleed cover image with:
//   • Top-left  : close (×) button
//   • Top-right : bill (🧾) button with item-count badge
//   • Below image (left-aligned row):
//       [AUDIO GUIDED pill]  [★ priceRange chip]
//   • Place name above the left-group, with a clear margin between them
//
//  ┌─────────────────────────────────────────┐
//  │  [×]                              [🧾]  │  ← top bar (absolute)
//  │                                         │
//  │         Cover image (full bleed)        │
//  │                                         │
//  │  Place Name (bold, white, bottom-left)  │
//  ├─────────────────────────────────────────┤
//  │  [AUDIO GUIDED]  [★ priceRange]         │  ← left group (below image)
//  └─────────────────────────────────────────┘

const PlaceDetailHero: React.FC<PlaceDetailHeroProps> = ({
  place,
  onViewAboutPlace
}) => {
  const description = place.translation?.description;
  const placeName = place.translation?.name ?? 'Unknown Place';

  return (
    <div className="w-full bg-[#1A1C1C]">

      {/* ── Image zone (relative for absolute children) ──────────────── */}
      <div className="relative w-full h-[530px]">

        {/* Cover image */}
        {place.coverImageUrl ? (
          <img
            src={place.coverImageUrl}
            alt={placeName}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-56 bg-gradient-to-br from-[#FE6A34] to-[#AB3500] flex items-center justify-center">
            <span className="text-6xl">🍜</span>
          </div>
        )}

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-black/30 pointer-events-none" />   

        {/* ── Info strip below the image — left-aligned badge group ────── */}
        <div className="absolute top-1/2 -translate-y-1/2 inset-x-0 px-8 flex flex-col gap-6 pb-12">

          <div className="flex items-center gap-3">
            {/* AUDIO GUIDED pill */}
            {(description !== null) && (
              <div className="flex items-center gap-2 rounded-full bg-[#0040A1] px-4 py-1">
                <SpeakerWaveIcon className="h-3.5 w-3.5 text-white" aria-hidden="true" />
                <span className="text-sm font-bold tracking-widest text-white uppercase">
                  Audio Guided
                </span>
              </div>
            )}

            {/* Price-range chip */}
            <div className="flex items-center gap-1 rounded-full bg-[#ffff]/50 backdrop-blur-md px-4 py-1">
              <span className="text-[#FACC15] text-xs">★</span>
              <span className="text-sm font-semibold text-white">4.8</span>
            </div>
          </div>

          {/* ── Place name (bottom of image) ───────────────────────────── */}
          <div > {/* Takes up remaining space to push name to the right of badges */}
            <h2 className="text-5xl font-extrabold leading-tight text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.5)]">
              {placeName}
            </h2>
          </div>
        </div>

        <div className="absolute -bottom-20 inset-x-8 max-w-md mx-auto rounded-2xl bg-white p-8 shadow-md border border-gray-100">
          {/* Section label */}
          <p className="text-sm font-bold text-[#0040A1] mb-2">
            Tóm tắt giới thiệu
          </p>

          {/* Description */}
          <p className="text-sm leading-relaxed text-[#424654] line-clamp-4 truncate">
            {description}
          </p>

          {/* Detail link row */}
          <button
            type="button"
            onClick={onViewAboutPlace}
            className="mt-3 flex items-center gap-1 text-sm font-semibold text-[#0040A1]
                      transition-opacity active:opacity-60"
            aria-label={`View full details for ${placeName}`}
          >
            <span>Xem thông tin quán chi tiết</span>
            <ArrowRightIcon className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default PlaceDetailHero;
