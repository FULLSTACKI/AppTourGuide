// ─── AboutPlace — Shared TypeScript Interfaces ───────────────────────────────
//
// All interfaces are self-contained so every sub-component imports from here
// instead of scattering prop definitions across files.

// ─── Gallery ──────────────────────────────────────────────────────────────────

export interface GalleryImage {
  /** Unique key / id for React list rendering. */
  id: string;
  /** Full image URL. */
  url: string;
  /** Accessible alt text. */
  alt: string;
}

// ─── Facilities ───────────────────────────────────────────────────────────────

export interface FacilityItem {
  /** Unique key. */
  id: string;
  /**
   * Semantic icon type — renders a matching Heroicon.
   * Extend this union when new facility types are needed.
   */
  icon: 'clock' | 'currency' | 'wifi' | 'parking' | 'phone' | 'globe';
  /** Small label above the value, e.g. "Hours" | "Range". */
  label: string;
  /** The actual value shown in bold, e.g. "5PM – 2AM" | "100k – 500k". */
  value: string;
}

// ─── Related Stories ──────────────────────────────────────────────────────────

export interface RelatedStory {
  /** Unique key. */
  id: string;
  /** Card cover image URL. */
  imageUrl: string;
  /** Alt text for the image. */
  imageAlt: string;
  /**
   * Category badge text, e.g. "CULTURE" | "GUIDE" | "FOOD".
   * Rendered as an orange pill overlaid on the image.
   */
  categoryBadge: string;
  /** Story title shown at the bottom of the card. */
  title: string;
}

// ─── Language Option ──────────────────────────────────────────────────────────

export interface LanguageOption {
  /** ISO 639-1 code used as the value, e.g. "en" | "vi". */
  code: string;
  /** Display label shown inside the toggle pill, e.g. "English" | "Tiếng Việt". */
  label: string;
}

// ─── Root Props ───────────────────────────────────────────────────────────────

export interface AboutPlaceProps {
  // ── Identity ────────────────────────────────────────────────────────────────

  /** The place title shown as the large bold heading. */
  name: string;
  /** Short location string shown below the name, e.g. "District 4". */
  district: string;
  /** Short category label, e.g. "Seafood Street". */
  category: string;
  /** Numeric star rating, e.g. 4.8. */
  rating: number;

  // ── Gallery ─────────────────────────────────────────────────────────────────

  /** Ordered list of gallery images.
   *  - Index 0: large left hero image
   *  - Index 1: top-right thumbnail
   *  - Index 2: bottom-right thumbnail
   *  - Index 3+: counted in the "+N" overflow badge
   */
  images: GalleryImage[];

  // ── Narrative ───────────────────────────────────────────────────────────────

  /** Section heading for the descriptive block, e.g. "Historical Context". */
  descriptionTitle: string;
  /** Full-length body text for the description section. */
  description: string;

  // ── Facilities ──────────────────────────────────────────────────────────────

  /** List of facility items rendered in the 2-column info grid. */
  facilities: FacilityItem[];

  // ── Language Toggle ─────────────────────────────────────────────────────────

  /** Ordered list of available language options. */
  languages: LanguageOption[];
  /** The currently selected language code. */
  selectedLanguage: string;

  // ── Related Stories ─────────────────────────────────────────────────────────

  /** Heading for the related-stories strip, e.g. "Related Stories Nearby". */
  storiesHeading: string;
  /** "See All" label — localised. */
  storiesSeeAllLabel: string;
  /** Stories shown in the horizontal-scroll strip. */
  relatedStories: RelatedStory[];

  // ── Callbacks ───────────────────────────────────────────────────────────────

  /** Triggered when the user taps the back / close button. */
  onBack: () => void;
  /** Triggered when the user taps the Share button. */
  onShare: () => void;
  /** Triggered when the user taps the Favourite / heart button. */
  onFavorite: () => void;
  /** Triggered when the user taps "Navigate to Entrance". */
  onNavigate: () => void;
  /** Triggered when the user switches language in the toggle. */
  onLanguageChange: (code: string) => void;
  /** Triggered when the user taps the "See All" link in Related Stories. */
  onSeeAllStories: () => void;
  /** Triggered when the user taps an individual related-story card. */
  onStoryPress: (story: RelatedStory) => void;
  /** Whether the place is already marked as a favourite. */
  isFavorite?: boolean;
}
