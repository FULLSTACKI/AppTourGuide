import React, { useEffect, useState } from 'react';
import { PlayCircleIcon, StopCircleIcon } from '@heroicons/react/24/solid';
import { PhotoIcon, MapPinIcon } from '@heroicons/react/24/outline';
import { StarIcon } from '@heroicons/react/24/solid';
import type { NearbyPlaceSummary } from './explorationMap.types';

// ─── Props ────────────────────────────────────────────────────────────────────

export interface PlaceCardProps {
  place: NearbyPlaceSummary;
  /** Whether this card is the currently highlighted / active place. */
  isActive: boolean;
  /** Called when the card body is tapped — updates map marker highlight. */
  onSelect: (place: NearbyPlaceSummary) => void;
  /**
   * Called when the user starts playback — lets the parent fly the map to this
   * place's coordinates and dispatch the selectPlace event.
   */
  onPlayStory: (place: NearbyPlaceSummary) => void;
}

// ─── Star rating ──────────────────────────────────────────────────────────────

const StarRating: React.FC<{ rating: number }> = ({ rating }) => (
  <div className="flex items-center gap-1">
    <StarIcon className="h-3.5 w-3.5 text-orange-400" />
    <span className="text-xs font-semibold text-gray-700">{rating.toFixed(1)}</span>
  </div>
);

// ─── PlaceCard ────────────────────────────────────────────────────────────────

/**
 * A single row card in the NearbyPlaces list.
 *
 * Audio behaviour (Web Speech API):
 * - Tapping "Play Story" calls `onPlayStory` (map fly + marker) AND starts
 *   speech synthesis reading `place.description` aloud.
 * - Tapping while speaking cancels the speech immediately.
 * - When `isActive` becomes false (another card was selected), speech is
 *   cancelled automatically to prevent overlapping narration.
 * - Cancels on unmount so voice doesn't outlive the component.
 */
const PlaceCard: React.FC<PlaceCardProps> = ({ place, isActive, onSelect, onPlayStory }) => {
  const [isPlaying, setIsPlaying] = useState(false);

  // ─── Auto-stop when this card loses focus ────────────────────────────────
  useEffect(() => {
    if (!isActive && isPlaying) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
    }
  }, [isActive, isPlaying]);

  // ─── Cleanup on unmount ──────────────────────────────────────────────────
  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  // ─── Play / stop toggle ──────────────────────────────────────────────────
  const handleTogglePlay = (e: React.MouseEvent) => {
    e.stopPropagation(); // don't fire onSelect on the parent button

    if (isPlaying) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
      return;
    }

    const text = place.description;
    if (!text) return; // nothing to speak

    // Cancel any lingering speech before starting a new one
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.onend = () => setIsPlaying(false);
    utterance.onerror = () => setIsPlaying(false);

    window.speechSynthesis.speak(utterance);

    // Notify parent: move the map + highlight marker
    onPlayStory(place);
    setIsPlaying(true);
  };

  // ─── Distance label ──────────────────────────────────────────────────────
  const distanceLabel =
    place.distanceMeters < 1000
      ? `${Math.round(place.distanceMeters)} m`
      : `${(place.distanceMeters / 1000).toFixed(1)} km`;

  const hasDescription = Boolean(place.description);

  return (
    <button
      type="button"
      onClick={() => onSelect(place)}
      className={[
        'flex w-full items-start gap-4 rounded-2xl bg-white p-4 text-left shadow-sm transition',
        isActive ? 'ring-2 ring-blue-500' : 'hover:shadow-md active:scale-[0.98]',
      ].join(' ')}
    >
      {/* ── Thumbnail ────────────────────────────────────────────────────── */}
      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-gray-100">
        {place.coverImageUrl ? (
          <img
            src={place.coverImageUrl}
            alt={place.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-blue-50">
            <PhotoIcon className="h-7 w-7 text-blue-300" />
          </div>
        )}
      </div>

      {/* ── Info column ──────────────────────────────────────────────────── */}
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        {/* Name */}
        <span className="line-clamp-2 text-sm font-bold leading-snug text-gray-900">
          {place.name}
        </span>

        {/* Rating + category */}
        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
          {place.rating !== undefined && <StarRating rating={place.rating} />}
          {place.category && (
            <span className="text-xs text-gray-500">
              {place.rating !== undefined && (
                <span className="mr-1 text-gray-300">•</span>
              )}
              {place.category}
            </span>
          )}
        </div>

        {/* Distance */}
        {!place.category && (
          <span className="text-xs text-gray-400">{distanceLabel}</span>
        )}
        {place.category && (
          <div className="flex items-center gap-1 text-xs text-gray-400">
            <MapPinIcon className="h-3.5 w-3.5 shrink-0 text-gray-400" />
            {distanceLabel}
          </div>
        )}

        {/* ── Play / Stop Story button ─────────────────────────────────── */}
        {hasDescription && (
          <button
            type="button"
            onClick={handleTogglePlay}
            aria-label={isPlaying ? 'Stop story' : (place.storyLabel ?? 'Play Story')}
            className={[
              'mt-1 flex w-full items-center justify-center gap-2 rounded-xl py-2.5',
              'transition active:scale-95',
              isPlaying
                ? 'bg-[#AB3500] hover:bg-[#922e00]'
                : 'bg-[#0d2f7e] hover:bg-[#0a2568]',
            ].join(' ')}
          >
            {isPlaying ? (
              <StopCircleIcon className="h-4 w-4 shrink-0 text-white" aria-hidden="true" />
            ) : (
              <PlayCircleIcon className="h-4 w-4 shrink-0 text-white" aria-hidden="true" />
            )}
            <span className="text-[11px] font-bold uppercase tracking-wide text-white">
              {isPlaying ? 'Stop' : (place.storyLabel ?? 'Play Story')}
            </span>
          </button>
        )}
      </div>
    </button>
  );
};

export default PlaceCard;
