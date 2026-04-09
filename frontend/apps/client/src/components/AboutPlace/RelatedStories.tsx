import React from 'react';
import { PhotoIcon } from '@heroicons/react/24/outline';
import type { RelatedStory } from './AboutPlaceProps';

// ─── Props ────────────────────────────────────────────────────────────────────

interface RelatedStoriesProps {
  /** Section heading, e.g. "Related Stories Nearby". */
  heading: string;
  /** "See All" link label. */
  seeAllLabel: string;
  stories: RelatedStory[];
  onSeeAll: () => void;
  onStoryPress: (story: RelatedStory) => void;
}

// ─── StoryCard ────────────────────────────────────────────────────────────────
//
// Individual horizontal-scroll card:
//  ┌─────────────────────┐
//  │   image             │
//  │                     │
//  │ [CULTURE] badge     │
//  │ Story title text    │
//  └─────────────────────┘

interface StoryCardProps {
  story: RelatedStory;
  onPress: (story: RelatedStory) => void;
}

const StoryCard: React.FC<StoryCardProps> = ({ story, onPress }) => (
  <button
    type="button"
    onClick={() => onPress(story)}
    aria-label={story.title}
    className="relative h-44 w-40 shrink-0 overflow-hidden rounded-2xl
               text-left shadow-sm transition-transform active:scale-[0.97]
               focus:outline-none"
  >
    {/* Cover image */}
    {story.imageUrl ? (
      <img
        src={story.imageUrl}
        alt={story.imageAlt}
        className="h-full w-full object-cover"
      />
    ) : (
      <div className="flex h-full w-full items-center justify-center bg-gray-100">
        <PhotoIcon className="h-8 w-8 text-gray-300" aria-hidden="true" />
      </div>
    )}

    {/* Dark gradient overlay (bottom half) */}
    <div
      className="pointer-events-none absolute inset-0
                 bg-gradient-to-t from-black/70 via-black/20 to-transparent"
    />

    {/* Category badge — bottom of card, above title */}
    <div className="absolute bottom-9 left-3">
      <span
        className="rounded-md bg-[#FE6A34] px-2 py-0.5
                   text-[9px] font-bold uppercase tracking-widest text-white"
      >
        {story.categoryBadge}
      </span>
    </div>

    {/* Story title */}
    <div className="absolute bottom-3 left-3 right-3">
      <p className="line-clamp-2 text-xs font-bold leading-tight text-white">
        {story.title}
      </p>
    </div>
  </button>
);

// ─── RelatedStories ───────────────────────────────────────────────────────────
//
// Horizontal-scroll strip with a header row and "See All" link.
//
//  Related Stories Nearby         See All
//  ┌──────┐ ┌──────┐ ┌──────┐
//  │ card │ │ card │ │ card │  …
//  └──────┘ └──────┘ └──────┘

const RelatedStories: React.FC<RelatedStoriesProps> = ({
  heading,
  seeAllLabel,
  stories,
  onSeeAll,
  onStoryPress,
}) => {
  if (stories.length === 0) return null;

  return (
    <div className="mt-6 pb-4">
      {/* ── Section header ────────────────────────────────────────────── */}
      <div className="mb-3 flex items-center justify-between px-4">
        <h2 className="text-base font-bold text-[#1A1C1C]">{heading}</h2>
        <button
          type="button"
          onClick={onSeeAll}
          aria-label="See all related stories"
          className="text-sm font-semibold text-[#0040A1]
                     transition-opacity hover:opacity-70 active:opacity-50"
        >
          {seeAllLabel}
        </button>
      </div>

      {/* ── Horizontal scroll strip ───────────────────────────────────── */}
      <div
        className="flex gap-3 overflow-x-auto px-4 pb-1
                   scrollbar-hide snap-x snap-mandatory"
        role="list"
        aria-label={heading}
      >
        {stories.map(story => (
          <div key={story.id} role="listitem" className="snap-start">
            <StoryCard story={story} onPress={onStoryPress} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default RelatedStories;
