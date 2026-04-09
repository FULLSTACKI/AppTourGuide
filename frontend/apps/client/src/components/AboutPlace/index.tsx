import React from 'react';
import type { AboutPlaceProps } from './AboutPlaceProps';
import PlaceGallery from './PlaceGallery';
import PlaceHeader from './PlaceHeader';
import NavigateCta from './NavigateCta';
import PlaceDescription from './PlaceDescription';
import PlaceFacilities from './PlaceFacilities';
import LanguageToggle from './LanguageToggle';
import RelatedStories from './RelatedStories';

// ─── AboutPlace ───────────────────────────────────────────────────────────────
//
// Pure presentational orchestrator — no API calls, no global state.
//
// ┌──────────────────────────────────────────────────┐
// │  PlaceHeader  (back · title · share · heart)     │
// │  PlaceGallery (hero + 2 thumbnails)              │
// │  PlaceHeader  (name · rating pill · subtitle)    │
// │  NavigateCta  (orange "Navigate" button)         │
// │  PlaceDescription (section title + body text)   │
// │  PlaceFacilities  (hours / range grid)           │
// │  LanguageToggle   (EN / VI pill switcher)        │
// │  RelatedStories   (horizontal scroll strip)      │
// └──────────────────────────────────────────────────┘

const AboutPlace: React.FC<AboutPlaceProps> = ({
  name,
  district,
  category,
  rating,
  images,
  descriptionTitle,
  description,
  facilities,
  languages,
  selectedLanguage,
  storiesHeading,
  storiesSeeAllLabel,
  relatedStories,
  onBack,
  onShare,
  onFavorite,
  onNavigate,
  onLanguageChange,
  onSeeAllStories,
  onStoryPress,
  isFavorite = false,
}) => (
  <div className="flex flex-col bg-[#F7F8FA]">

    {/* ── Top navigation bar: back · centred name · share + heart ─────── */}
    <PlaceHeader
      name={name}
      district={district}
      category={category}
      rating={rating}
      isFavorite={isFavorite}
      onBack={onBack}
      onShare={onShare}
      onFavorite={onFavorite}
    />

    {/* ── Photo gallery ─────────────────────────────────────────────────── */}
    <div className="px-4 pb-2">
      <PlaceGallery
        images={images}
        totalCount={images.length}
      />
    </div>

    {/* ── Place name + rating + subtitle ───────────────────────────────── */}
    {/* The name/district/category are already inside PlaceHeader above.    */}
    {/* This second block renders the large-format name below the gallery,  */}
    {/* matching the design where the name appears AFTER the photos.        */}
    <div className="px-4 pt-2 pb-1">
      <div className="flex items-start justify-between gap-3">
        <h1 className="flex-1 text-2xl font-extrabold leading-tight text-[#0040A1]">
          {name}
        </h1>
        <div
          className="mt-1 flex shrink-0 items-center gap-1.5 rounded-xl
                     bg-[#FE6A34] px-3 py-1.5"
          aria-label={`Rating: ${rating.toFixed(1)} stars`}
        >
          {/* Inline star — avoids importing StarIcon twice */}
          <svg
            className="h-3.5 w-3.5 fill-white"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
          </svg>
          <span className="text-sm font-bold text-white">{rating.toFixed(1)}</span>
        </div>
      </div>
      <p className="mt-0.5 text-sm text-[#424654]">
        {district}
        {category && (
          <>
            <span className="mx-1.5 text-gray-400">•</span>
            {category}
          </>
        )}
      </p>
    </div>

    {/* ── "Navigate to Entrance" CTA ──────────────────────────────────────── */}
    <NavigateCta label="Navigate to Entrance" onNavigate={onNavigate} />

    {/* ── Historical / descriptive section ─────────────────────────────── */}
    <PlaceDescription
      title={descriptionTitle}
      description={description}
    />

    {/* ── Facilities grid (hours, price range, etc.) ───────────────────── */}
    <PlaceFacilities facilities={facilities} />

    {/* ── Language selector ─────────────────────────────────────────────── */}
    <LanguageToggle
      options={languages}
      selectedCode={selectedLanguage}
      onSelect={onLanguageChange}
    />

    {/* ── Related stories horizontal strip ─────────────────────────────── */}
    <RelatedStories
      heading={storiesHeading}
      seeAllLabel={storiesSeeAllLabel}
      stories={relatedStories}
      onSeeAll={onSeeAllStories}
      onStoryPress={onStoryPress}
    />

    {/* Bottom breathing room */}
    <div className="h-6" />
  </div>
);

export default AboutPlace;

// Re-export types so consumers only need one import path
export type { AboutPlaceProps, GalleryImage, FacilityItem, RelatedStory, LanguageOption } from './AboutPlaceProps';
