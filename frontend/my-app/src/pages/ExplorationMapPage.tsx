import React, { useState, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

import SearchBar from '../components/exploration/SearchBar';
import MapContainer from '../components/exploration/MapContainer';
import NearbyPlaces from '../components/exploration/NearbyPlaces';
import BottomTabBar from '../components/exploration/BottomTabBar';

import type { MapMarker, NearbyPlaceSummary, BottomTab } from '../components/exploration/explorationMap.types';

// ─── Mock data (replace with API calls when wiring up) ────────────────────────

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

// ─── Tab → route mapping ─────────────────────────────────────────────────────

const TAB_ROUTES: Record<BottomTab, string> = {
  explore: '/explore',
  translate: '/translate',
  orders: '/orders',
};

// ─── ExplorationMapPage ───────────────────────────────────────────────────────

const ExplorationMapPage: React.FC = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const [searchValue, setSearchValue] = useState<string>('');
  const [activePlaceId, setActivePlaceId] = useState<string | null>(null);

  // Derive active tab from the current URL path.
  const activeTab: BottomTab =
    (Object.entries(TAB_ROUTES).find(([, path]) => pathname.startsWith(path))?.[0] as BottomTab) ??
    'explore';

  // Sync active state onto markers
  const markers: MapMarker[] = MOCK_MARKERS.map(m => ({
    ...m,
    isActive: m.placeId === activePlaceId,
  }));

  const handleSearch = useCallback((query: string) => {
    console.log('[ExplorationMapPage] search:', query);
  }, []);

  const handleMarkerPress = useCallback((placeId: string) => {
    setActivePlaceId(prev => (prev === placeId ? null : placeId));
  }, []);

  const handlePlaceSelect = useCallback((place: NearbyPlaceSummary) => {
    setActivePlaceId(place.id);
  }, []);

  const handlePlayStory = useCallback((place: NearbyPlaceSummary) => {
    console.log('[ExplorationMapPage] play story:', place.id);
  }, []);

  const handlePlaceDetail = useCallback(() => {
    // TODO: open PlaceDetailSheet
  }, []);

  const handleTabChange = useCallback((tab: BottomTab) => {
    navigate(TAB_ROUTES[tab]);
  }, [navigate]);

  return (
    /**
     * Layout (top -> bottom):
     *   [SearchBar – floats absolute over map, top of screen]
     *   [MapContainer – fills the upper ~45% of the screen]
     *   [NearbyPlaces – white sheet, scrollable, fills lower portion]
     *   [BottomTabBar – fixed at very bottom]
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
            onVoiceSearch={() => console.log('[ExplorationMapPage] voice search')}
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
      <BottomTabBar activeTab={activeTab} onTabChange={handleTabChange} />
    </div>
  );
};

export default ExplorationMapPage;
