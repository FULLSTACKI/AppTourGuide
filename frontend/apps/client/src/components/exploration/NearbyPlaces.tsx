import React from 'react';
import { MapIcon } from '@heroicons/react/24/outline';
import type { NearbyPlacesProps } from './explorationMap.types';
import PlaceCard from './PlaceCard';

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
            <MapIcon className="h-3.5 w-3.5 shrink-0 text-blue-500" />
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
