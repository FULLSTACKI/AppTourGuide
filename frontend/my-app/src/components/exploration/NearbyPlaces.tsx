import React from 'react';
import type { NearbyPlacesProps, NearbyPlaceSummary } from './explorationMap.types';

// ─── Star rating ──────────────────────────────────────────────────────────────

const StarRating: React.FC<{ rating: number }> = ({ rating }) => (
  <div className="flex items-center gap-1">
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 20"
      fill="currentColor"
      className="h-3.5 w-3.5 text-orange-400"
    >
      <path
        fillRule="evenodd"
        d="M10.868 2.884c-.321-.772-1.415-.772-1.736 0l-1.83 4.401-4.753.381c-.833.067-1.171 1.107-.536 1.651l3.62 3.102-1.106 4.637c-.194.813.691 1.456 1.405 1.02L10 15.591l4.069 2.485c.713.436 1.598-.207 1.404-1.02l-1.106-4.637 3.62-3.102c.635-.544.297-1.584-.536-1.65l-4.752-.382-1.831-4.401Z"
        clipRule="evenodd"
      />
    </svg>
    <span className="text-xs font-semibold text-gray-700">{rating.toFixed(1)}</span>
  </div>
);

// ─── Place card (vertical list item) ─────────────────────────────────────────

interface PlaceCardProps {
  place: NearbyPlaceSummary;
  isActive: boolean;
  onSelect: (place: NearbyPlaceSummary) => void;
  onPlayStory: (place: NearbyPlaceSummary) => void;
}

const PlaceCard: React.FC<PlaceCardProps> = ({ place, isActive, onSelect, onPlayStory }) => {
  const distanceLabel =
    place.distanceMeters < 1000
      ? `${Math.round(place.distanceMeters)} m`
      : `${(place.distanceMeters / 1000).toFixed(1)} km`;

  return (
    <button
      type="button"
      onClick={() => onSelect(place)}
      className={[
        'flex w-full items-start gap-4 rounded-2xl bg-white p-4 text-left shadow-sm transition',
        isActive ? 'ring-2 ring-blue-500' : 'hover:shadow-md active:scale-[0.98]',
      ].join(' ')}
    >
      {/* Thumbnail */}
      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-gray-100">
        {place.coverImageUrl ? (
          <img
            src={place.coverImageUrl}
            alt={place.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-blue-50">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="h-7 w-7 text-blue-300"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z"
              />
            </svg>
          </div>
        )}
      </div>

      {/* Info column */}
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

        {/* Distance chip (only when no category shown) */}
        {!place.category && (
          <span className="text-xs text-gray-400">{distanceLabel}</span>
        )}

        {/* Distance under category when category exists */}
        {place.category && (
          <div className="flex items-center gap-1 text-xs text-gray-400">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-3.5 w-3.5 shrink-0 text-gray-400">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" />
            </svg>
            {distanceLabel}
          </div>
        )}

        {/* PLAY STORY button */}
        <button
          type="button"
          onClick={e => {
            e.stopPropagation();
            onPlayStory(place);
          }}
          className="mt-1 flex w-full items-center justify-center gap-2 rounded-xl bg-[#0d2f7e] py-2.5 transition hover:bg-[#0a2568] active:scale-95"
        >
          {/* Play circle icon */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="h-4 w-4 shrink-0 text-white"
          >
            <path
              fillRule="evenodd"
              d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12Zm14.024-.983a1.125 1.125 0 0 1 0 1.966l-5.603 3.113A1.125 1.125 0 0 1 9 15.113V8.887c0-.857.921-1.4 1.671-.983l5.603 3.113Z"
              clipRule="evenodd"
            />
          </svg>
          <span className="text-[11px] font-bold uppercase tracking-wide text-white">
            {place.storyLabel ?? 'Play Story'}
          </span>
        </button>
      </div>
    </button>
  );
};

// ─── NearbyPlaces panel ───────────────────────────────────────────────────────

const NearbyPlaces: React.FC<NearbyPlacesProps> = ({
  places,
  sectionLabel = 'NEARBY YOU',
  heading = 'Local Gems',
  distanceBadge,
  activePlaceId,
  onPlaceSelect,
  onPlayStory,
  isLoading = false,
  isExpanded = true,
  onToggleExpand,
}) => {
  return (
    <div className="w-full rounded-t-3xl bg-white shadow-[0_-6px_32px_rgba(0,0,0,0.12)]">
      {/* Drag handle */}
      <button
        type="button"
        onClick={onToggleExpand}
        className="flex w-full flex-col items-center pb-1 pt-3"
        aria-label={isExpanded ? 'Collapse' : 'Expand'}
      >
        <span className="h-1 w-10 rounded-full bg-gray-300" />
      </button>

      {/* Panel header */}
      <div className="flex items-end justify-between px-5 pb-3 pt-2">
        <div className="flex flex-col gap-0.5">
          <span className="text-[11px] font-bold uppercase tracking-widest text-blue-600">
            {sectionLabel}
          </span>
          <h2 className="text-2xl font-extrabold leading-tight text-gray-900">{heading}</h2>
        </div>

        {/* Distance badge */}
        {distanceBadge && (
          <div className="flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="h-3.5 w-3.5 shrink-0 text-blue-500"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 6.75V15m6-6v8.25m.503 3.498 4.875-2.437c.381-.19.622-.58.622-1.006V4.82c0-.836-.88-1.38-1.628-1.006l-3.869 1.934c-.317.159-.69.159-1.006 0L9.503 3.252a1.125 1.125 0 0 0-1.006 0L3.622 5.689C3.24 5.88 3 6.27 3 6.695V19.18c0 .836.88 1.38 1.628 1.006l3.869-1.934c.317-.159.69-.159 1.006 0l4.994 2.497c.317.158.69.158 1.006 0Z" />
            </svg>
            <span className="text-xs font-semibold text-blue-600">{distanceBadge}</span>
          </div>
        )}
      </div>

      {/* Place list */}
      {isLoading ? (
        <div className="flex items-center justify-center gap-2 py-10 text-blue-400">
          <svg className="h-5 w-5 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
          </svg>
          <span className="text-sm font-medium">Loading nearby places...</span>
        </div>
      ) : places.length === 0 ? (
        <div className="flex items-center justify-center py-10 text-sm text-gray-400">
          No places found nearby
        </div>
      ) : (
        <div className="flex flex-col gap-3 overflow-y-auto px-4 pb-4">
          {places.map(p => (
            <PlaceCard
              key={p.id}
              place={p}
              isActive={p.id === activePlaceId}
              onSelect={onPlaceSelect}
              onPlayStory={onPlayStory}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default NearbyPlaces;
