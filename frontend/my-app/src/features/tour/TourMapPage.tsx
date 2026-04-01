import React, { useEffect, useState, useRef, useCallback } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useGeolocation } from '../../hooks/useGeolocation';
import { haversineDistance } from '../../utils/haversine';
import { placesService } from '../../api/tourService';
import type { PlaceDto } from '../../types/tour';
import PlaceDetailSheet from './PlaceDetailSheet';

const AUTOPLAY_RADIUS_METERS = 15;

/** Maps our short lang codes to BCP-47 speech synthesis locale tags */
const SPEECH_LANG_MAP: Record<string, string> = {
  en: 'en-US',
  vi: 'vi-VN',
  ja: 'ja-JP',
  ko: 'ko-KR',
  zh: 'zh-CN',
};

/** Language option definition */
interface LanguageOption {
  code: string;
  flag: string;
  nativeName: string;
  englishName: string;
}

const LANGUAGES: LanguageOption[] = [
  { code: 'en', flag: '🇺🇸', nativeName: 'English', englishName: 'English' },
  { code: 'vi', flag: '🇻🇳', nativeName: 'Tiếng Việt', englishName: 'Vietnamese' },
  { code: 'ja', flag: '🇯🇵', nativeName: '日本語', englishName: 'Japanese' },
  { code: 'ko', flag: '🇰🇷', nativeName: '한국어', englishName: 'Korean' },
  { code: 'zh', flag: '🇨🇳', nativeName: '中文', englishName: 'Chinese' },
];

// ─── Onboarding Welcome Screen ───────────────────────────────
interface WelcomeOnboardingProps {
  selectedLang: string;
  onLanguageChange: (code: string) => void;
  onStart: () => void;
}

const HERO_BG =
  'https://images.unsplash.com/photo-1559592413-7cec4d0cbb28?auto=format&fit=crop&w=800&q=80';

const WelcomeOnboarding: React.FC<WelcomeOnboardingProps> = ({
  selectedLang,
  onLanguageChange,
  onStart,
}) => {
  const [showLangPicker, setShowLangPicker] = useState(false);
  const activeLang = LANGUAGES.find(l => l.code === selectedLang) ?? LANGUAGES[0];
  const otherLangs = LANGUAGES.filter(l => l.code !== selectedLang);

  return (
    <div className="fixed inset-0 z-[2000] flex flex-col overflow-hidden bg-[#0040a1]">
      {/* Background hero image */}
      <div className="absolute inset-0">
        <img
          src={HERO_BG}
          alt="Da Nang landmark"
          className="h-full w-full object-cover"
        />
        {/* Ocean blue gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-[rgba(0,64,161,0.4)] via-[rgba(0,64,161,0.2)] to-[rgba(0,64,161,0.9)]" />
      </div>

      {/* Top dark vignette */}
      <div className="absolute left-0 top-0 h-32 w-full bg-gradient-to-b from-black/40 to-transparent" />

      {/* Main content */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-between px-8 pb-16 pt-20">
        {/* ── Brand Identity (Top) ──────────────────────── */}
        <header className="flex flex-col items-center animate-fade-in-up">
          <h1
            className="font-serif-display text-4xl font-bold text-white text-center drop-shadow-[0_4px_4px_rgba(0,0,0,0.25)]"
          >
            Welcome, babe!
          </h1>
          <p className="mt-2 max-w-[280px] text-center text-base font-medium leading-6 tracking-wide text-[#ccd8ff]">
            Forget the language barrier. Let us tell you the story behind every
            dish and guide you through the streets like a true local.
          </p>
        </header>

        {/* ── Language Selector (Center) ────────────────── */}
        <section
          className="w-full max-w-sm animate-fade-in-up-delay-1"
          aria-label="Language selection"
        >
          <p className="mb-3 ml-1 text-sm font-semibold uppercase tracking-[0.1em] text-white/80">
            Select Your Language
          </p>

          {/* Active language card */}
          <button
            type="button"
            onClick={() => setShowLangPicker(prev => !prev)}
            className="flex h-[72px] w-full items-center justify-between rounded-2xl
                       border border-white/20 bg-white/10 px-6 backdrop-blur-xl
                       transition-all active:scale-[0.98]"
            aria-expanded={showLangPicker}
            aria-haspopup="listbox"
          >
            <span className="flex items-center gap-4">
              <span className="text-3xl" role="img" aria-label={activeLang.englishName}>
                {activeLang.flag}
              </span>
              <span className="flex flex-col items-start text-left">
                <span className="text-xl font-bold text-white">
                  {activeLang.nativeName} – {activeLang.englishName}
                </span>
                <span className="text-sm font-normal text-white/60">
                  Current Selection
                </span>
              </span>
            </span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2.5}
              stroke="currentColor"
              className={`h-4 w-4 text-white/70 transition-transform duration-200 ${
                showLangPicker ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
            </svg>
          </button>

          {/* Alternative language options */}
          <div
            className={`mt-4 flex flex-col gap-3 overflow-hidden transition-all duration-300 ${
              showLangPicker ? 'max-h-[400px] opacity-100' : 'max-h-0 opacity-0'
            }`}
            role="listbox"
            aria-label="Available languages"
          >
            {otherLangs.map(lang => (
              <button
                key={lang.code}
                type="button"
                role="option"
                aria-selected={false}
                onClick={() => {
                  onLanguageChange(lang.code);
                  setShowLangPicker(false);
                }}
                className="flex h-16 w-full items-center justify-between rounded-2xl
                           border border-white/10 bg-white/5 px-6 backdrop-blur-md
                           transition-all hover:bg-white/10 active:scale-[0.98]"
              >
                <span className="flex items-center gap-4">
                  <span className="text-2xl opacity-70" role="img" aria-label={lang.englishName}>
                    {lang.flag}
                  </span>
                  <span className="text-lg font-semibold text-white/80">
                    {lang.nativeName}
                  </span>
                </span>
                <span className="text-xs font-bold uppercase tracking-widest text-white/40">
                  Switch
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* ── CTA (Bottom) ─────────────────────────────── */}
        <div className="flex w-full max-w-md flex-col items-center gap-6 animate-fade-in-up-delay-2">
          <p className="text-center text-base font-medium leading-6 tracking-wide text-white/30">
            Touch the culture, taste the soul.
            <br />
            Language is no longer a barrier.
          </p>

          <button
            type="button"
            onClick={onStart}
            className="flex h-[72px] w-full items-center justify-center gap-3 rounded-2xl
                       bg-[#fe6a34] text-xl font-extrabold tracking-tight text-white
                       shadow-[0_8px_32px_rgba(254,106,52,0.3)]
                       transition-all hover:brightness-110 active:scale-95"
          >
            Start My Journey
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={3}
              stroke="currentColor"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
            </svg>
          </button>

          <p className="text-center text-sm font-medium text-white/50">
            By starting, you agree to our{' '}
            <span className="text-white underline decoration-white/30 underline-offset-2">
              Terms of Service
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};

// ─── GPS Status Badge ────────────────────────────────────────
interface GpsStatusBadgeProps {
  isTracking: boolean;
  error: string | null;
}

const GpsStatusBadge: React.FC<GpsStatusBadgeProps> = ({ isTracking, error }) => (
  <div
    className="absolute left-4 top-4 z-[1000] flex items-center gap-2 rounded-xl
               bg-white/90 px-3 py-2 text-sm font-medium shadow-lg backdrop-blur-sm"
  >
    {isTracking ? (
      <>
        <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
        <span className="text-green-700">GPS Active</span>
      </>
    ) : error ? (
      <>
        <span className="h-2 w-2 rounded-full bg-red-500" />
        <span className="text-red-600 max-w-[180px] truncate">{error}</span>
      </>
    ) : (
      <>
        <span className="h-2 w-2 rounded-full bg-yellow-500 animate-pulse" />
        <span className="text-yellow-700">Acquiring GPS…</span>
      </>
    )}
  </div>
);

// ─── Speaking Indicator Pill ─────────────────────────────────
interface SpeakingPillProps {
  onStop: () => void;
}

const SpeakingPill: React.FC<SpeakingPillProps> = ({ onStop }) => (
  <button
    type="button"
    onClick={onStop}
    className="absolute left-4 top-16 z-[1000] flex items-center gap-2 rounded-full
               bg-[#fe6a34] px-4 py-2.5 text-sm font-semibold text-white shadow-lg
               animate-pulse transition-colors hover:bg-[#e55a28]"
    aria-label="Stop narration"
  >
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path d="M13.5 4.06c0-1.336-1.616-2.005-2.56-1.06l-4.5 4.5H4.508c-1.141 0-2.318.664-2.66 1.905A9.76 9.76 0 0 0 1.5 12c0 .898.121 1.768.35 2.595.341 1.24 1.518 1.905 2.659 1.905h1.93l4.5 4.5c.945.945 2.561.276 2.561-1.06V4.06ZM18.584 5.106a.75.75 0 0 1 1.06 0c3.808 3.807 3.808 9.98 0 13.788a.75.75 0 0 1-1.06-1.06 8.25 8.25 0 0 0 0-11.668.75.75 0 0 1 0-1.06Z" />
      <path d="M15.932 7.757a.75.75 0 0 1 1.061 0 6 6 0 0 1 0 8.486.75.75 0 0 1-1.06-1.061 4.5 4.5 0 0 0 0-6.364.75.75 0 0 1 0-1.06Z" />
    </svg>
    Speaking…
    <span className="text-xs opacity-75">(tap to stop)</span>
  </button>
);

// ─── Language Switch (Map overlay) ───────────────────────────
interface MapLanguageSelectorProps {
  lang: string;
  onChange: (lang: string) => void;
}

const MapLanguageSelector: React.FC<MapLanguageSelectorProps> = ({ lang, onChange }) => {
  const activeLang = LANGUAGES.find(l => l.code === lang) ?? LANGUAGES[0];

  return (
    <div className="absolute right-4 top-4 z-[1000]">
      <div className="relative">
        <select
          value={lang}
          onChange={e => onChange(e.target.value)}
          title="Select language"
          className="appearance-none rounded-xl bg-white/90 py-2.5 pl-10 pr-8 text-sm
                     font-semibold shadow-lg backdrop-blur-sm outline-none
                     transition-colors hover:bg-white"
          aria-label="Select language"
        >
          {LANGUAGES.map(l => (
            <option key={l.code} value={l.code}>
              {l.flag} {l.nativeName}
            </option>
          ))}
        </select>
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-lg">
          {activeLang.flag}
        </span>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={2}
          stroke="currentColor"
          className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-500"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
        </svg>
      </div>
    </div>
  );
};

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// ─── Main TourMapPage ────────────────────────────────────────
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

const TourMapPage: React.FC = () => {
  const { position, error: geoError, isTracking } = useGeolocation();
  const [lang, setLang] = useState('en');
  const [places, setPlaces] = useState<PlaceDto[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<PlaceDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [onboardingComplete, setOnboardingComplete] = useState(false);

  // Track which places have already auto-narrated (by place ID)
  const narratedRef = useRef<Set<string>>(new Set());
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);
  const placeMarkersRef = useRef<L.Marker[]>([]);

  // Fetch places whenever language changes
  useEffect(() => {
    setLoading(true);
    placesService
      .getAll(lang)
      .then(data => {
        setPlaces(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [lang]);

  // Initialize Leaflet map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current).setView([16.0471, 108.2068], 16); // Da Nang default
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Update user marker on map
  useEffect(() => {
    if (!mapRef.current || !position) return;

    const { latitude, longitude } = position;

    if (userMarkerRef.current) {
      userMarkerRef.current.setLatLng([latitude, longitude]);
    } else {
      const userIcon = L.divIcon({
        html: '<div style="width:16px;height:16px;background:#3b82f6;border:3px solid white;border-radius:50%;box-shadow:0 0 6px rgba(0,0,0,0.3);"></div>',
        iconSize: [16, 16],
        iconAnchor: [8, 8],
        className: '',
      });
      userMarkerRef.current = L.marker([latitude, longitude], { icon: userIcon })
        .addTo(mapRef.current)
        .bindPopup('You are here');
      mapRef.current.setView([latitude, longitude], 17);
    }
  }, [position]);

  // Update place markers on map
  useEffect(() => {
    if (!mapRef.current) return;

    // Clear old markers
    placeMarkersRef.current.forEach(m => m.remove());
    placeMarkersRef.current = [];

    places.forEach(place => {
      const placeIcon = L.divIcon({
        html: '<div style="width:24px;height:24px;background:#f97316;border:3px solid white;border-radius:50%;box-shadow:0 0 8px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;font-size:12px;">🍜</div>',
        iconSize: [24, 24],
        iconAnchor: [12, 12],
        className: '',
      });

      const marker = L.marker([place.latitude, place.longitude], { icon: placeIcon })
        .addTo(mapRef.current!)
        .bindPopup(
          `<strong>${place.translation?.name ?? 'Unknown'}</strong><br/>` +
          `<em>${place.priceRange}</em><br/>` +
          `<small>${place.translation?.description?.substring(0, 100) ?? ''}...</small>`
        );

      marker.on('click', () => setSelectedPlace(place));
      placeMarkersRef.current.push(marker);
    });
  }, [places]);

  // ─── Speak a description via Web Speech API ────────────────
  const speakText = useCallback(
    (text: string) => {
      window.speechSynthesis.cancel(); // always stop any in-progress speech
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = SPEECH_LANG_MAP[lang] ?? 'en-US';
      utterance.rate = 0.95;
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    },
    [lang]
  );

  // ─── Unlock speech engine (browser autoplay policy) ────────
  const handleStartJourney = useCallback(() => {
    // Fire a silent utterance from a user gesture to satisfy browser policy
    const silent = new SpeechSynthesisUtterance('');
    window.speechSynthesis.speak(silent);
    setAudioUnlocked(true);
    setOnboardingComplete(true);

    // Invalidate the map size after the onboarding overlay is removed
    setTimeout(() => {
      mapRef.current?.invalidateSize();
    }, 100);
  }, []);

  // ─── Auto-narrate when within AUTOPLAY_RADIUS_METERS ──────
  const checkProximitySpeech = useCallback(() => {
    if (!audioUnlocked || !position || places.length === 0) return;

    for (const place of places) {
      if (narratedRef.current.has(place.id)) continue;

      const dist = haversineDistance(
        position.latitude,
        position.longitude,
        place.latitude,
        place.longitude
      );

      if (dist < AUTOPLAY_RADIUS_METERS && place.translation?.description) {
        narratedRef.current.add(place.id);
        setSelectedPlace(place);

        // Build narration: name + description
        const name = place.translation.name ?? '';
        const desc = place.translation.description;
        speakText(name ? `${name}. ${desc}` : desc);
        break; // only trigger one at a time
      }
    }
  }, [audioUnlocked, position, places, speakText]);

  useEffect(() => {
    checkProximitySpeech();
  }, [checkProximitySpeech]);

  // Reset narrated set & stop speech when language changes
  useEffect(() => {
    narratedRef.current.clear();
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, [lang]);

  // Cleanup speech on unmount
  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  return (
    <div className="relative h-screen w-screen overflow-hidden">
      {/* Map container (always mounted so Leaflet initializes) */}
      <div ref={mapContainerRef} className="absolute inset-0 z-0" />

      {/* ── Onboarding Welcome Screen ─────────────────────── */}
      {!onboardingComplete && (
        <WelcomeOnboarding
          selectedLang={lang}
          onLanguageChange={setLang}
          onStart={handleStartJourney}
        />
      )}

      {/* ── Map overlay controls (visible after onboarding) ── */}
      {onboardingComplete && (
        <>
          {/* Language selector on map */}
          <MapLanguageSelector lang={lang} onChange={setLang} />

          {/* GPS status indicator */}
          <GpsStatusBadge isTracking={isTracking} error={geoError} />

          {/* Speaking indicator pill */}
          {isSpeaking && (
            <SpeakingPill
              onStop={() => {
                window.speechSynthesis.cancel();
                setIsSpeaking(false);
              }}
            />
          )}

          {/* Loading indicator */}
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

          {/* Selected place detail sheet */}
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
