import React from 'react';
import { useTourMap } from '../hooks/useTourMap';
import WelcomeOnboarding from '../components/tour/WelcomeOnboarding';
import MapLanguageSelector from '../components/tour/MapLanguageSelector';
import GpsStatusBadge from '../components/tour/GpsStatusBadge';
import SpeakingPill from '../components/tour/SpeakingPill';
import PlaceDetailSheet from '../components/tour/PlaceDetailSheet';

// ─── TourMapPage ──────────────────────────────────────────────────────────────
//
// Pure orchestrator: calls useTourMap() for all logic, renders sub-components.
// No business logic lives here — only layout and prop-passing.
//
// Sub-component responsibilities:
//   WelcomeOnboarding   — full-screen language picker + CTA
//   MapLanguageSelector — map-overlay language dropdown
//   GpsStatusBadge      — GPS tracking status pill
//   SpeakingPill        — narration-in-progress indicator
//   PlaceDetailSheet    — bottom sheet with menus / combos
//   <div mapContainerRef> — Leaflet mount point (managed by useTourMap)

const TourMapPage: React.FC = () => {
  const {
    lang,
    setLang,
    loading,
    selectedPlace,
    setSelectedPlace,
    onboardingComplete,
    handleStartJourney,
    geoError,
    isTracking,
    isSpeaking,
    stopSpeech,
    mapContainerRef,
  } = useTourMap();

  return (
    <div className="relative h-screen w-screen overflow-hidden">
      {/* Leaflet map (always mounted — useTourMap attaches the L.Map here) */}
      <div ref={mapContainerRef} className="absolute inset-0 z-0" />

      {/* ── Onboarding overlay ──────────────────────────────────────────── */}
      {!onboardingComplete && (
        <WelcomeOnboarding
          selectedLang={lang}
          onLanguageChange={setLang}
          onStart={handleStartJourney}
        />
      )}

      {/* ── Map overlay controls ─────────────────────────────────────────── */}
      {onboardingComplete && (
        <>
          <MapLanguageSelector lang={lang} onChange={setLang} />
          <GpsStatusBadge isTracking={isTracking} error={geoError} />

          {isSpeaking && <SpeakingPill onStop={stopSpeech} />}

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

          {selectedPlace && (
            <PlaceDetailSheet
              place={selectedPlace}
              lang={lang}
              onClose={() => setSelectedPlace(null)}
            />
          )}
        </>
      )}
    </div>
  );
};

export default TourMapPage;
