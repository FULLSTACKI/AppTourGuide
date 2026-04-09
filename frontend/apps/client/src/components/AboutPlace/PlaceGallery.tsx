import React from 'react';
import { PhotoIcon } from '@heroicons/react/24/outline';
import type { GalleryImage } from './AboutPlaceProps';

// ─── Props ────────────────────────────────────────────────────────────────────

interface PlaceGalleryProps {
  images: GalleryImage[];
  /** Total photo count shown as the "1/N Photos" pill on the hero. */
  totalCount: number;
  /** Called when the user taps any image — opens full-screen gallery. */
  onImagePress?: (index: number) => void;
}

// ─── Fallback tile ────────────────────────────────────────────────────────────

const ImageFallback: React.FC = () => (
  <div className="flex h-full w-full items-center justify-center bg-gray-100">
    <PhotoIcon className="h-8 w-8 text-gray-300" aria-hidden="true" />
  </div>
);

// ─── PlaceGallery ─────────────────────────────────────────────────────────────
//
// Layout (matches design):
//
//  ┌──────────────────────┬──────────────┐
//  │                      │  thumb[1]    │
//  │    hero  (images[0]) ├──────────────┤
//  │                      │  thumb[2]    │  ← "+N" badge if images.length > 3
//  └──────────────────────┴──────────────┘
//   "1/N Photos" pill  (bottom-left of hero)
//
// • Hero image is always images[0]; if missing a gradient placeholder fills it.
// • Right column shows images[1] and images[2]; if absent, fallback tiles appear.
// • If there are more than 3 images, a translucent "+N" chip overlays thumb[2].

const PlaceGallery: React.FC<PlaceGalleryProps> = ({
  images,
  totalCount,
  onImagePress,
}) => {
  const hero = images[0] ?? null;
  const thumb1 = images[1] ?? null;
  const thumb2 = images[2] ?? null;
  const overflow = totalCount > 3 ? totalCount - 3 : 0;

  return (
    <div className="flex h-52 w-full overflow-hidden rounded-2xl">

      {/* ── Hero (left, 60 % width) ─────────────────────────────────────── */}
      <button
        type="button"
        onClick={() => onImagePress?.(0)}
        aria-label="View photo 1"
        className="relative h-full w-[60%] shrink-0 overflow-hidden focus:outline-none"
      >
        {hero ? (
          <img
            src={hero.url}
            alt={hero.alt}
            className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
          />
        ) : (
          <ImageFallback />
        )}

        {/* Gradient overlay so the pill is legible over any image */}
        <div
          className="pointer-events-none absolute inset-0
                     bg-gradient-to-t from-black/50 via-transparent to-transparent"
        />

        {/* "1/N Photos" pill — bottom-left */}
        <div
          className="absolute bottom-3 left-3 flex items-center gap-1
                     rounded-full bg-black/50 px-3 py-1 backdrop-blur-sm"
          aria-label={`1 of ${totalCount} photos`}
        >
          <span className="text-[11px] font-semibold text-white">
            1/{totalCount} Photos
          </span>
        </div>
      </button>

      {/* ── Right column (40 % width, two stacked thumbnails) ───────────── */}
      <div className="ml-1.5 flex h-full w-[40%] flex-col gap-1.5">

        {/* Thumbnail 1 */}
        <button
          type="button"
          onClick={() => onImagePress?.(1)}
          aria-label="View photo 2"
          className="relative h-1/2 w-full overflow-hidden rounded-r-2xl rounded-tl-none
                     focus:outline-none"
        >
          {thumb1 ? (
            <img
              src={thumb1.url}
              alt={thumb1.alt}
              className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
            />
          ) : (
            <ImageFallback />
          )}
        </button>

        {/* Thumbnail 2 — shows "+N" overflow badge when needed */}
        <button
          type="button"
          onClick={() => onImagePress?.(2)}
          aria-label={overflow > 0 ? `View ${overflow} more photos` : 'View photo 3'}
          className="relative h-1/2 w-full overflow-hidden rounded-r-2xl rounded-bl-none
                     focus:outline-none"
        >
          {thumb2 ? (
            <img
              src={thumb2.url}
              alt={thumb2.alt}
              className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
            />
          ) : (
            <ImageFallback />
          )}

          {/* "+N" overflow chip */}
          {overflow > 0 && (
            <div
              className="absolute inset-0 flex items-center justify-center
                         bg-black/50 backdrop-blur-[1px]"
            >
              <span className="text-lg font-bold text-white">+{overflow}</span>
            </div>
          )}
        </button>
      </div>
    </div>
  );
};

export default PlaceGallery;
