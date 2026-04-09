import type { PlaceDto } from '../../types/tour';

// ─── Bottom Tab Bar ───────────────────────────────────────────────────────────

/** Tab identifiers for the bottom navigation bar. */
export type BottomTab = 'explore' | 'translate' | 'orders';

export interface BottomTabBarProps {
  activeTab: BottomTab;
  onTabChange: (tab: BottomTab) => void;
}

// ─── Shared Primitives ────────────────────────────────────────────────────────

/** A lightweight summary used in the NearbyPlaces list. */
export interface NearbyPlaceSummary {
  id: string;
  name: string;
  coverImageUrl: string;
  priceRange: string;
  /** Straight-line distance from the user in metres. */
  distanceMeters: number;
  latitude: number;
  longitude: number;
  /** Average star rating, e.g. 4.8 */
  rating?: number;
  /** Short category label, e.g. "Traditional Noodles" | "Historic Landmark" */
  category?: string;
  /** Label for the CTA, e.g. "PLAY STORY IN KOREAN" */
  storyLabel?: string;
  /** URL for the narration audio file served by the backend. */
  audioUrl?: string;
  /** Plain-text description read aloud by the Web Speech API. */
  description?: string;
}

// ─── Navbar ───────────────────────────────────────────────────────────────────

export interface NavbarProps {
  /** ISO 639-1 language code currently active, e.g. "en" | "vi". */
  selectedLang: string;
  /** Called when the user picks a different language. */
  onLanguageChange: (code: string) => void;
  /** Called when the user taps the back / home button. */
  onBack?: () => void;
  /** Title shown in the centre of the bar. */
  title?: string;
}

// ─── SearchBar ────────────────────────────────────────────────────────────────

export interface SearchBarProps {
  /** Controlled value of the text input. */
  value: string;
  /** Called on every keystroke. */
  onChange: (value: string) => void;
  /** Called when the user submits the search (Enter or search button). */
  onSearch: (query: string) => void;
  /** Called when the user clears the input. */
  onClear: () => void;
  /** Called when the user taps the microphone button. */
  onVoiceSearch?: () => void;
  placeholder?: string;
  /** Whether a search is currently in flight. */
  isLoading?: boolean;
}

// ─── MapContainer ─────────────────────────────────────────────────────────────

/** Visual icon variant shown inside the orange map pin. */
export type MapMarkerIcon = 'camera' | 'castle' | 'food' | 'default';

export interface MapMarker {
  placeId: string;
  latitude: number;
  longitude: number;
  /** Whether this marker is the currently highlighted one. */
  isActive: boolean;
  /** Label shown in the white callout beneath the pin. */
  label?: string;
  /** Icon rendered inside the orange square pin. */
  icon?: MapMarkerIcon;
}

export interface MapContainerProps {
  /** Centre the map on these coordinates; undefined = user geolocation. */
  center?: { lat: number; lng: number };
  zoom?: number;
  markers: MapMarker[];
  /** Called when the user taps a map marker. */
  onMarkerPress: (placeId: string) => void;
  /** Called when the map viewport changes (pan / zoom). */
  onViewportChange?: (bounds: {
    north: number;
    south: number;
    east: number;
    west: number;
  }) => void;
  /** Whether the map is still loading tiles / data. */
  isLoading?: boolean;
}

// ─── NearbyPlaces ─────────────────────────────────────────────────────────────

export interface NearbyPlacesProps {
  places: NearbyPlaceSummary[];
  /** Subtitle shown above the section heading, e.g. "NEARBY YOU" */
  sectionLabel?: string;
  /** Main bold heading, e.g. "Local Gems" */
  heading?: string;
  /** Badge text shown next to heading, e.g. "1.2km away" */
  distanceBadge?: string;
  /** The id of the place that is currently selected / highlighted. */
  activePlaceId?: string | null;
  /** Called when the user taps a place card. */
  onPlaceSelect: (place: NearbyPlaceSummary) => void;
  /** Called when the user taps "Play Story" on a card. */
  onPlayStory: (place: NearbyPlaceSummary) => void;
  /** Called when the user wants to view full details (opens the detail sheet). */
  onPlaceDetail: (place: PlaceDto) => void;
  /** Whether the list is loading. */
  isLoading?: boolean;
  /** Whether the panel is expanded (bottom-sheet open state). */
  isExpanded?: boolean;
  onToggleExpand?: () => void;
}