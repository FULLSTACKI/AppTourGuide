import React from 'react';
import type { AboutDishProps } from './types';
import DishHero from './DishHero';
import DishTranslations from './DishTranslations';
import DishPriceBlock from './DishPriceBlock';
import DishDescription from './DishDescription';
import DishMetaGrid from './DishMetaGrid';
import DishActions from './DishActions';

// ─── AboutDish ────────────────────────────────────────────────────────────────
//
// Pure presentational orchestrator — zero API calls, zero global state,
// zero side effects. All data arrives via props; all interactions fire callbacks.
//
// Rendered top-to-bottom order (mirrors design):
//
//  1. DishHero          — hero image + nav bar + dietary pills + original name
//  2. DishTranslations  — white card with LANGUAGE LABEL / translated name pairs
//  3. DishPriceBlock    — large VND price + approx converted chip
//  4. DishDescription   — body paragraphs (collapsible)
//  5. DishMetaGrid      — 2-col metadata grid (portion, wait time, etc.)
//  6. DishActions       — full-width orange CTA + sub-hint

const AboutDish: React.FC<AboutDishProps> = ({
  originalName,
  imageUrl,
  imageAlt,
  dietaryTags,
  translations,
  basePrice,
  baseCurrencyCode,
  convertedPrice,
  convertedCurrencyCode,
  convertedCurrencySymbol,
  descriptionParagraphs,
  metaItems,
  ctaLabel,
  ctaHint,
  onBack,
  onShare,
  onFavorite,
  onViewAllDishes,
  isFavorite = false,
}) => (
  <div className="flex flex-col bg-[#F7F8FA]">

    {/* 1 ── Hero ───────────────────────────────────────────────────────── */}
    <DishHero
      imageUrl={imageUrl}
      imageAlt={imageAlt}
      originalName={originalName}
      dietaryTags={dietaryTags}
      isFavorite={isFavorite}
      onBack={onBack}
      onShare={onShare}
      onFavorite={onFavorite}
    />

    {/* 2 ── Translations card ──────────────────────────────────────────── */}
    <DishTranslations translations={translations} />

    {/* 3 ── Price block ────────────────────────────────────────────────── */}
    <DishPriceBlock
      basePrice={basePrice}
      baseCurrencyCode={baseCurrencyCode}
      convertedPrice={convertedPrice}
      convertedCurrencyCode={convertedCurrencyCode}
      convertedCurrencySymbol={convertedCurrencySymbol}
    />

    {/* 4 ── Description paragraphs ─────────────────────────────────────── */}
    <DishDescription
      paragraphs={descriptionParagraphs}
      collapsedCount={2}
    />

    {/* 5 ── Metadata grid (portion, wait time, etc.) ───────────────────── */}
    <DishMetaGrid items={metaItems} />

    {/* 6 ── CTA ────────────────────────────────────────────────────────── */}
    <DishActions
      ctaLabel={ctaLabel}
      ctaHint={ctaHint}
      onViewAllDishes={onViewAllDishes}
    />

    {/* Bottom breathing room */}
    <div className="h-6" />
  </div>
);

export default AboutDish;

// ─── Re-exports ───────────────────────────────────────────────────────────────
// Consumers can import types from a single path:
//   import AboutDish, { type AboutDishProps } from '@/components/AboutDish'

export type {
  AboutDishProps,
  DietaryTag,
  DietaryTagVariant,
  DishTranslationEntry,
  DishMetaItem,
  DishMetaIcon,
} from './types';
