import React, { useState, useCallback } from 'react';

import SearchBar from './SearchBar';
import MapContainer from './MapContainer';
import NearbyPlaces from './NearbyPlaces';
import BottomTabBar from './BottomTabBar';

import type { MapMarker, NearbyPlaceSummary, BottomTab } from './explorationMap.types';

// ─── Mock data (replace with API calls in Phase 2) ────────────────────────────

const MOCK_MARKERS: MapMarker[] = [
  {
    placeId: '1',
    latitude: 37.5512,
    longitude: 126.9882,
    isActive: false,
    icon: 'camera',
    label: 'N Seoul View',
  },
  {
    placeId: '2',
    latitude: 37.5796,
    longitude: 126.977,
    isActive: false,
    icon: 'castle',
    label: 'Gyeongbokgung',
  },
];

const MOCK_NEARBY: NearbyPlaceSummary[] = [
  {
    id: '1',
    name: 'Myeongdong Kalguksu',
    coverImageUrl: '',
    priceRange: '$$',
    distanceMeters: 120,
    latitude: 37.5636,
    longitude: 126.9869,
    rating: 4.8,
    category: 'Traditional Noodles',
    storyLabel: 'PLAY STORY IN KOREAN',
  },
  {
    id: '2',
    name: 'Gyeongbokgung Palace',
    coverImageUrl: '',
    priceRange: 'Free',
    distanceMeters: 300,
    latitude: 37.5796,
    longitude: 126.977,
    category: 'Historic Landmark',
    storyLabel: 'PLAY STORY IN KOREAN',
  },
];

// ─── ExplorationMap ───────────────────────────────────────────────────────────

const ExplorationMap: React.FC = () => {
  const [searchValue, setSearchValue] = useState<string>('');
  const [activePlaceId, setActivePlaceId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<BottomTab>('explore');

  // Sync active state onto markers
  const markers: MapMarker[] = MOCK_MARKERS.map(m => ({
    ...m,
    isActive: m.placeId === activePlaceId,
  }));

  const handleSearch = useCallback((query: string) => {
    // Phase 2: call search API
    console.log('[ExplorationMap] search:', query);
  }, []);

  const handleMarkerPress = useCallback((placeId: string) => {
    setActivePlaceId(prev => (prev === placeId ? null : placeId));
  }, []);

  const handlePlaceSelect = useCallback((place: NearbyPlaceSummary) => {
    setActivePlaceId(place.id);
  }, []);

  const handlePlayStory = useCallback((place: NearbyPlaceSummary) => {
    // Phase 2: open audio story player
    console.log('[ExplorationMap] play story:', place.id);
  }, []);

  const handlePlaceDetail = useCallback(() => {
    // Phase 2: open PlaceDetailSheet
  }, []);

  return (
    /**
     * Layout (top -> bottom):
     *   [SearchBar – floats absolute over map, top of screen]
     *   [MapContainer – fills the upper ~45% of the screen]
     *   [NearbyPlaces – white sheet, scrollable, fills lower portion]
     *   [BottomTabBar – fixed at very bottom]
     *
     * Matches the image exactly: no top Navbar visible,
     * map is the background, search floats over it,
     * bottom sheet scrolls, tab bar is pinned.
     */
    <div className="fixed inset-0 flex flex-col overflow-hidden bg-white">
      {/* ── Map zone (upper portion) ──────────────────────────────────────── */}
      <div className="relative h-[42%] shrink-0">
        <MapContainer
          center={{ lat: 37.5512, lng: 126.9882 }}
          zoom={14}
          markers={markers}
          onMarkerPress={handleMarkerPress}
          isLoading={false}
        />

        {/* SearchBar floats over the map at the top */}
        <div className="absolute inset-x-0 top-0 z-10 px-4 pt-4">
          <SearchBar
            value={searchValue}
            onChange={setSearchValue}
            onSearch={handleSearch}
            onClear={() => setSearchValue('')}
            onVoiceSearch={() => console.log('[ExplorationMap] voice search')}
            placeholder="Tim quan hoac mon ngon..."
          />
        </div>
      </div>

      {/* ── NearbyPlaces bottom sheet (fills remaining space above tab bar) */}
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto">
          <NearbyPlaces
            places={MOCK_NEARBY}
            sectionLabel="NEARBY YOU"
            heading="Local Gems"
            distanceBadge="1.2km away"
            activePlaceId={activePlaceId}
            onPlaceSelect={handlePlaceSelect}
            onPlayStory={handlePlayStory}
            onPlaceDetail={handlePlaceDetail}
            isLoading={false}
          />
        </div>
      </div>

      {/* ── Bottom tab bar ────────────────────────────────────────────────── */}
      <BottomTabBar activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
};

export default ExplorationMap;
