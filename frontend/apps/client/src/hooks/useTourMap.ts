import { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useGeolocation } from './useGeolocation';
import { haversineDistance } from '../utils/haversine';
import { placesService } from '../api/tourService';
import { SPEECH_LANG_MAP } from '../types/tourUi';
import type { PlaceDto } from '../types/tour';
import type { NearbyPlaceSummary, MapMarker } from '../components/exploration/explorationMap.types';

// ─── Constants ────────────────────────────────────────────────────────────────

/** Proximity radius (metres) that triggers auto-narration. */
const AUTOPLAY_RADIUS_METERS = 15;

/** Default map centre: Da Nang, Vietnam. */
const DA_NANG_CENTER: [number, number] = [16.0471, 108.2068];
const DEFAULT_ZOOM = 16;

// ─── Options ──────────────────────────────────────────────────────────────────

export interface UseTourMapOptions {
  /**
   * Called when a place marker is clicked or proximity auto-narration fires.
   * The page should use this to update URL search params (URL-driven state).
   * If not provided, the hook's internal selectedPlace state is set instead.
   */
  onSelectPlace?: (place: PlaceDto) => void;
}

// ─── Return type ──────────────────────────────────────────────────────────────

export interface UseTourMapReturn {
  // Language
  lang: string;
  setLang: (lang: string) => void;

  // Places / loading
  places: PlaceDto[];
  loading: boolean;

  // Onboarding
  onboardingComplete: boolean;
  handleStartJourney: () => void;

  // GPS
  position: { latitude: number; longitude: number; accuracy: number } | null;
  geoError: string | null;
  isTracking: boolean;

  // Speech
  isSpeaking: boolean;
  stopSpeech: () => void;

  // Search (controlled input for SearchBar)
  searchQuery: string;
  setSearchQuery: (q: string) => void;

  // Exploration map state
  activePlaceId: string | null;
  setActivePlaceId: (id: string | null) => void;

  // Derived data — live, no mocks
  /** PlaceDto[] mapped → NearbyPlaceSummary[] with real distance from user position. */
  nearbyPlaces: NearbyPlaceSummary[];
  /** PlaceDto[] mapped → MapMarker[] with isActive flag driven by activePlaceId. */
  nearbyMarkers: MapMarker[];

  // DOM ref for the Leaflet map container div
  mapContainerRef: React.RefObject<HTMLDivElement | null>;

  /** Smoothly pan + zoom the Leaflet map to the given coordinates. */
  flyToPlace: (latitude: number, longitude: number) => void;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useTourMap(options: UseTourMapOptions = {}): UseTourMapReturn {
  const { onSelectPlace } = options;
  const { position, error: geoError, isTracking } = useGeolocation();

  const [lang, setLangState] = useState('en');
  const [places, setPlaces] = useState<PlaceDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [onboardingComplete, setOnboardingComplete] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activePlaceId, setActivePlaceId] = useState<string | null>(null);

  // Refs
  const narratedRef = useRef<Set<string>>(new Set());
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);
  const placeMarkersRef = useRef<L.Marker[]>([]);

  // ─── Language setter: also reset narration state ──────────────────────────
  const setLang = useCallback((code: string) => {
    setLangState(code);
  }, []);

  // ─── Fetch places whenever language changes ───────────────────────────────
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

  // ─── Initialize Leaflet map ───────────────────────────────────────────────
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current).setView(DA_NANG_CENTER, DEFAULT_ZOOM);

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

  // ─── Update user location marker ─────────────────────────────────────────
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

  // ─── Sync place markers to the map ───────────────────────────────────────
  useEffect(() => {
    if (!mapRef.current) return;

    // Remove stale markers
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

      marker.on('click', () => onSelectPlace?.(place));
      placeMarkersRef.current.push(marker);
    });
  }, [places, onSelectPlace]);

  // ─── Web Speech API — speak a text string ────────────────────────────────
  const speakText = useCallback(
    (text: string) => {
      window.speechSynthesis.cancel();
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

  const stopSpeech = useCallback(() => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, []);

  // ─── Onboarding completion: unlock audio + show map ──────────────────────
  const handleStartJourney = useCallback(() => {
    // Fire a silent utterance from a user-gesture context to satisfy browser
    // autoplay policy before the first real narration.
    const silent = new SpeechSynthesisUtterance('');
    window.speechSynthesis.speak(silent);
    setAudioUnlocked(true);
    setOnboardingComplete(true);

    // Leaflet needs a size invalidation after the overlay is removed.
    setTimeout(() => {
      mapRef.current?.invalidateSize();
    }, 100);
  }, []);

  // ─── Proximity auto-narration ─────────────────────────────────────────────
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
        onSelectPlace?.(place);

        const name = place.translation.name ?? '';
        const desc = place.translation.description;
        speakText(name ? `${name}. ${desc}` : desc);
        break; // one narration at a time
      }
    }
  }, [audioUnlocked, position, places, speakText, onSelectPlace]);

  useEffect(() => {
    checkProximitySpeech();
  }, [checkProximitySpeech]);

  // ─── Reset narration + speech when language changes ───────────────────────
  useEffect(() => {
    narratedRef.current.clear();
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, [lang]);

  // ─── Cleanup speech on unmount ───────────────────────────────────────────
  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  // ─── Fly to a specific place on the Leaflet map ───────────────────────────
  const flyToPlace = useCallback((latitude: number, longitude: number) => {
    mapRef.current?.flyTo([latitude, longitude], 18, { duration: 1.2 });
  }, []);

  // ─── Derived: NearbyPlaceSummary[] from live PlaceDto[] ──────────────────
  const nearbyPlaces = useMemo<NearbyPlaceSummary[]>(() =>
    places.map(p => ({
      id: p.id,
      name: p.translation?.name ?? p.id,
      coverImageUrl: p.coverImageUrl ?? '',
      priceRange: p.priceRange,
      distanceMeters: position
        ? haversineDistance(position.latitude, position.longitude, p.latitude, p.longitude)
        : 0,
      latitude: p.latitude,
      longitude: p.longitude,
      audioUrl: p.translation?.audioUrl,
      description: p.translation?.description,
    })),
  [places, position]);

  // ─── Derived: MapMarker[] from live PlaceDto[] ────────────────────────────
  const nearbyMarkers = useMemo<MapMarker[]>(() =>
    places.map(p => ({
      placeId: p.id,
      latitude: p.latitude,
      longitude: p.longitude,
      isActive: p.id === activePlaceId,
      icon: 'food' as const,
      label: p.translation?.name ?? p.id,
    })),
  [places, activePlaceId]);

  return {
    lang,
    setLang,
    places,
    loading,
    onboardingComplete,
    handleStartJourney,
    position,
    geoError,
    isTracking,
    isSpeaking,
    stopSpeech,
    searchQuery,
    setSearchQuery,
    activePlaceId,
    setActivePlaceId,
    nearbyPlaces,
    nearbyMarkers,
    mapContainerRef,
    flyToPlace,
  };
}
