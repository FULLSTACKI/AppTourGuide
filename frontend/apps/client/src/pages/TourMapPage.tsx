import React, { useCallback, useMemo } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';

import { useTourMap } from '../hooks/useTourMap';

// ─── Tour overlay components ──────────────────────────────────────────────────
import WelcomeOnboarding from '../components/tour/WelcomeOnboarding';
import MapLanguageSelector from '../components/tour/MapLanguageSelector';
import GpsStatusBadge from '../components/tour/GpsStatusBadge';
import SpeakingPill from '../components/tour/SpeakingPill';
import PlaceDetailSheet from '../components/tour/PlaceDetailSheet';

// ─── Exploration UI components ────────────────────────────────────────────────
import SearchBar from '../components/exploration/SearchBar';
import NearbyPlaces from '../components/exploration/NearbyPlaces';
import BottomTabBar from '../components/exploration/BottomTabBar';

import type { BottomTab, NearbyPlaceSummary } from '../components/exploration/explorationMap.types';
import type { PlaceDto } from '../types/tour';

// ─── Tab → route mapping ──────────────────────────────────────────────────────

const TAB_ROUTES: Record<BottomTab, string> = {
  explore: '/tour',
  translate: '/translate',
  orders: '/orders',
};

// ─── TourMapPage ──────────────────────────────────────────────────────────────
//
// Single Source of Truth orchestrator.
//
// Layout (top → bottom):
//   ┌─────────────────────────────────────┐  h-[45%]
//   │  Leaflet map (mapContainerRef div)  │
//   │    SearchBar         (float top)    │
//   │    MapLanguageSelector (float TR)   │
//   │    GpsStatusBadge      (float TL)   │
//   │    SpeakingPill        (float TL)   │
//   │    Loading spinner   (float center) │
//   └─────────────────────────────────────┘
//   ┌─────────────────────────────────────┐  flex-1 overflow-y-auto
//   │  NearbyPlaces (live API data)       │
//   └─────────────────────────────────────┘
//   ┌─────────────────────────────────────┐  shrink-0
//   │  BottomTabBar                       │
//   └─────────────────────────────────────┘
//
//   WelcomeOnboarding  — fixed overlay, shown when !onboardingComplete
//   PlaceDetailSheet   — absolute overlay, shown when selectedPlace != null

const TourMapPage: React.FC = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  // ─── URL-driven place selection ─────────────────────────────────────────
  // When a marker is clicked (in hook) or user taps a card, we set ?placeId=xxx.
  // When the sheet closes (or user taps browser-back), we remove the param.
  const handleSelectPlace = useCallback(
    (place: PlaceDto) => setSearchParams({ placeId: place.id }),
    [setSearchParams],
  );

  const handleCloseSheet = useCallback(
    () => setSearchParams({}),
    [setSearchParams],
  );

  const {
    lang,
    setLang,
    places,
    loading,
    onboardingComplete,
    handleStartJourney,
    geoError,
    isTracking,
    isSpeaking,
    stopSpeech,
    searchQuery,
    setSearchQuery,
    activePlaceId,
    setActivePlaceId,
    nearbyPlaces,
    mapContainerRef,
    flyToPlace,
  } = useTourMap({ onSelectPlace: handleSelectPlace });

  // Derive the PlaceDto that matches the URL param (if any)
  const sheetPlaceId = searchParams.get('placeId');
  const sheetPlace = useMemo(
    () => (sheetPlaceId ? places.find(p => p.id === sheetPlaceId) ?? null : null),
    [sheetPlaceId, places],
  );

  // ─── Tab routing ────────────────────────────────────────────────────────
  const activeTab: BottomTab =
    (Object.entries(TAB_ROUTES).find(([, path]) => pathname.startsWith(path))?.[0] as BottomTab) ??
    'explore';

  const handleTabChange = useCallback(
    (tab: BottomTab) => navigate(TAB_ROUTES[tab]),
    [navigate],
  );

  // ─── Search ──────────────────────────────────────────────────────────────
  const handleSearch = useCallback((query: string) => {
    // Future: filter nearbyPlaces or pan the Leaflet map to a result.
    console.log('[TourMapPage] search:', query);
  }, []);

  // ─── Place selection (syncs map marker highlight + opens sheet) ──────────
  const handlePlaceSelect = useCallback((place: NearbyPlaceSummary) => {
    setActivePlaceId(activePlaceId === place.id ? null : place.id);
  }, [setActivePlaceId, activePlaceId]);

  // ─── Play story: highlight marker + fly map + open PlaceDetailSheet ────────
  const handlePlayStory = useCallback((place: NearbyPlaceSummary) => {
    // 1. Highlight the map marker for this place
    setActivePlaceId(place.id);
    // 2. Fly the Leaflet map to the place's coordinates
    flyToPlace(place.latitude, place.longitude);
    // 3. Open sheet via URL param — the matching PlaceDto will be resolved by sheetPlace
    setSearchParams({ placeId: place.id });
  }, [setActivePlaceId, flyToPlace, setSearchParams]);

  const handlePlaceDetail = useCallback((place: PlaceDto) => {
    handleSelectPlace(place);
  }, [handleSelectPlace]);

  return (
    <div className="fixed inset-0 flex flex-col overflow-hidden bg-white">

      {/* ── Map zone (upper 45%) ───────────────────────────────────────────── */}
      <div className="relative h-[45%] shrink-0">
        {/* Leaflet mount point — useTourMap attaches L.Map here */}
        <div ref={mapContainerRef} className="absolute inset-0 z-0" />

        {/* SearchBar floated over map top */}
        <div className="absolute inset-x-0 top-0 z-10 px-4 pt-4 mt-safe">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            onSearch={handleSearch}
            onClear={() => setSearchQuery('')}
            onVoiceSearch={() => console.log('[TourMapPage] voice search')}
          />
        </div>

        {/* Map overlay controls (only after onboarding) */}
        {onboardingComplete && (
          <>
            <MapLanguageSelector lang={lang} onChange={setLang} />
            <GpsStatusBadge isTracking={isTracking} error={geoError} />
            {isSpeaking && <SpeakingPill onStop={stopSpeech} />}
          </>
        )}

        {/* Loading spinner */}
        {loading && (
          <div className="absolute left-1/2 top-1/2 z-[1000] -translate-x-1/2 -translate-y-1/2">
            <div className="flex items-center gap-3 rounded-2xl bg-white/90 px-6 py-4 shadow-lg backdrop-blur-sm">
              <svg
                className="h-5 w-5 animate-spin text-[#fe6a34]"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              <span className="text-sm font-medium text-gray-700">Loading places…</span>
            </div>
          </div>
        )}
      </div>

      {/* ── NearbyPlaces — live API data, no mocks ──────────────────────── */}
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto">
          <NearbyPlaces
            places={nearbyPlaces}
            sectionLabel="NEARBY YOU"
            heading="Local Gems"
            activePlaceId={activePlaceId}
            onPlaceSelect={handlePlaceSelect}
            onPlayStory={handlePlayStory}
            onPlaceDetail={handlePlaceDetail}
            isLoading={loading}
          />
        </div>
      </div>

      {/* ── Bottom tab bar ────────────────────────────────────────────────── */}
      <BottomTabBar activeTab={activeTab} onTabChange={handleTabChange} />

      {/* ── PlaceDetailSheet — URL-driven overlay ────────────────────────── */}
      <PlaceDetailSheet
        place={sheetPlace}
        isOpen={!!sheetPlace}
        lang={lang}
        onClose={handleCloseSheet}
      />

      {/* ── WelcomeOnboarding — fixed full-screen overlay ─────────────────── */}
      {!onboardingComplete && (
        <WelcomeOnboarding
          selectedLang={lang}
          onLanguageChange={setLang}
          onStart={handleStartJourney}
        />
      )}
    </div>
  );
};

export default TourMapPage;
