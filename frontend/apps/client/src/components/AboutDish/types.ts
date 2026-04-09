// ─── AboutDish — Shared TypeScript Interfaces ─────────────────────────────────
//
// All types live here so every sub-component imports from a single source of
// truth instead of scattering prop definitions across files.

// ─── Dietary Tag ──────────────────────────────────────────────────────────────

/**
 * A single dietary / allergen tag shown as a coloured pill on the hero image.
 *
 * `variant` controls the pill colour:
 *  - `'warning'`  → warm orange/red (e.g. Spicy, Contains Peanuts)
 *  - `'safe'`     → cool blue/teal (e.g. Gluten-Free, Vegan)
 *  - `'neutral'`  → gray
 */
export type DietaryTagVariant = 'warning' | 'safe' | 'neutral';

export interface DietaryTag {
  /** Unique key / id for React list rendering. */
  id: string;
  /** Display label, e.g. "Spicy" | "Gluten-Free". */
  label: string;
  /** Colour variant of the pill. */
  variant: DietaryTagVariant;
  /** Optional emoji or symbol prepended to the label, e.g. "🌶". */
  icon?: string;
}

// ─── Translation Entry ────────────────────────────────────────────────────────

/**
 * One translated representation of the dish name in a specific language.
 * The card renders each entry as:
 *
 *   LANGUAGE CODE (small caps label)
 *   Translated dish name  (bold, large)
 */
export interface DishTranslationEntry {
  /** ISO 639-1 code, e.g. "ko" | "en" | "vi". */
  languageCode: string;
  /**
   * Display label for the language code shown above the name.
   * E.g. "KOREAN" | "ENGLISH" | "VIETNAMESE"
   */
  languageLabel: string;
  /** Translated dish name. */
  name: string;
  /**
   * When true the name is rendered in the accent colour (`#0040A1` blue).
   * Typically the primary/user language is accented; others are dark.
   */
  isAccented?: boolean;
}

// ─── Metadata Item ────────────────────────────────────────────────────────────

/**
 * A single info cell shown in the 2-column metadata grid.
 * Each cell: icon + small-caps label + bold value.
 *
 * E.g.:  🍴  PORTION    |   ⏰  WAIT TIME
 *        Appetizer       |   15 – 20 mins
 *        (2–3 pax)       |
 */
export type DishMetaIcon = 'utensils' | 'clock' | 'fire' | 'leaf' | 'globe' | 'info';

export interface DishMetaItem {
  /** Unique key. */
  id: string;
  /** Semantic icon identifier. */
  icon: DishMetaIcon;
  /** Small-caps label above the value, e.g. "PORTION" | "WAIT TIME". */
  label: string;
  /** Primary value displayed in bold, e.g. "Appetizer" | "15 – 20 mins". */
  value: string;
  /** Optional second line of the value, e.g. "(2–3 pax)". */
  valueSub?: string;
}

// ─── Root Props ───────────────────────────────────────────────────────────────

export interface AboutDishProps {
  // ── Identity ────────────────────────────────────────────────────────────────

  /** The dish's original Vietnamese name shown in bold white on the hero. */
  originalName: string;

  // ── Hero ────────────────────────────────────────────────────────────────────

  /** Full URL of the dish's cover / hero photo. */
  imageUrl: string;
  /** Accessible alt text for the hero image. */
  imageAlt: string;
  /** Dietary / allergen tags shown as pill overlays on the hero. */
  dietaryTags: DietaryTag[];

  // ── Translations card ────────────────────────────────────────────────────

  /**
   * Array of name translations.
   * Display order is preserved (first entry rendered first).
   */
  translations: DishTranslationEntry[];

  // ── Pricing ──────────────────────────────────────────────────────────────

  /** Base price in Vietnamese Dong (always shown). */
  basePrice: number;
  /** ISO 4217 currency code of the base price, e.g. "VND". */
  baseCurrencyCode: string;
  /** Price already converted to the user's local currency (null → omit chip). */
  convertedPrice: number | null;
  /** ISO 4217 code of the converted currency, e.g. "USD" | "KRW". */
  convertedCurrencyCode: string | null;
  /** Display symbol of the converted currency, e.g. "$" | "₩". */
  convertedCurrencySymbol: string | null;

  // ── Description ──────────────────────────────────────────────────────────

  /**
   * One or more body paragraphs describing the dish.
   * Each string in the array is rendered as a separate `<p>` element.
   */
  descriptionParagraphs: string[];

  // ── Metadata grid ────────────────────────────────────────────────────────

  /** Info cells shown in the 2-column metadata grid (e.g. portion, wait time). */
  metaItems: DishMetaItem[];

  // ── CTA ─────────────────────────────────────────────────────────────────

  /** Label on the primary orange CTA button, e.g. "VIEW ALL DISHES". */
  ctaLabel: string;
  /** Optional hint text shown below the CTA button. */
  ctaHint?: string;

  // ── Callbacks ────────────────────────────────────────────────────────────

  /** Triggered when the user taps the back / close button. */
  onBack: () => void;
  /** Triggered when the user taps the Share button. */
  onShare: () => void;
  /** Triggered when the user taps the Favourite / heart button. */
  onFavorite: () => void;
  /** Triggered when the user taps the primary CTA (e.g. "View All Dishes"). */
  onViewAllDishes: () => void;

  // ── Optional state ───────────────────────────────────────────────────────

  /** Whether the dish is already saved/favourited by the user. */
  isFavorite?: boolean;
}
