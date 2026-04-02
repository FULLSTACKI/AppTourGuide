import { useEffect, useState, useRef, useCallback } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useGeolocation } from './useGeolocation';
import { haversineDistance } from '../utils/haversine';
import { placesService } from '../api/tourService';
import { SPEECH_LANG_MAP } from '../types/tourUi';
import type { PlaceDto } from '../types/tour';

// ─── Constants ────────────────────────────────────────────────────────────────

/** Proximity radius (metres) that triggers auto-narration. */
const AUTOPLAY_RADIUS_METERS = 15;

/** Default map centre: Da Nang, Vietnam. */
const DA_NANG_CENTER: [number, number] = [16.0471, 108.2068];
const DEFAULT_ZOOM = 16;

// ─── Return type ──────────────────────────────────────────────────────────────

export interface UseTourMapReturn {
  // Language
  lang: string;
  setLang: (lang: string) => void;

  // Places / loading
  places: PlaceDto[];
  loading: boolean;

  // Selected place (opens detail sheet)
  selectedPlace: PlaceDto | null;
  setSelectedPlace: (place: PlaceDto | null) => void;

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

  // DOM ref for the Leaflet map container div
  mapContainerRef: React.RefObject<HTMLDivElement | null>;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useTourMap(): UseTourMapReturn {
  const { position, error: geoError, isTracking } = useGeolocation();

  const [lang, setLangState] = useState('en');
  const [places, setPlaces] = useState<PlaceDto[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<PlaceDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [onboardingComplete, setOnboardingComplete] = useState(false);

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

      marker.on('click', () => setSelectedPlace(place));
      placeMarkersRef.current.push(marker);
    });
  }, [places]);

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
        setSelectedPlace(place);

        const name = place.translation.name ?? '';
        const desc = place.translation.description;
        speakText(name ? `${name}. ${desc}` : desc);
        break; // one narration at a time
      }
    }
  }, [audioUnlocked, position, places, speakText]);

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

  return {
    lang,
    setLang,
    places,
    loading,
    selectedPlace,
    setSelectedPlace,
    onboardingComplete,
    handleStartJourney,
    position,
    geoError,
    isTracking,
    isSpeaking,
    stopSpeech,
    mapContainerRef,
  };
}
