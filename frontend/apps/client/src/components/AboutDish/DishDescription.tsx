import React, { useState } from 'react';
import { ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/24/outline';

// ─── Props ────────────────────────────────────────────────────────────────────

interface DishDescriptionProps {
  /**
   * Array of body paragraphs.
   * Each string is rendered as a separate `<p>` element.
   */
  paragraphs: string[];
  /** "Read more" toggle label — localised by the parent. */
  readMoreLabel?: string;
  /** "Read less" toggle label — localised by the parent. */
  readLessLabel?: string;
  /**
   * Maximum number of paragraphs to show when collapsed.
   * Defaults to 1 (only the first paragraph visible initially).
   */
  collapsedCount?: number;
}

// ─── DishDescription ──────────────────────────────────────────────────────────
//
// Renders one or more body paragraphs with a "Read more / Read less" toggle
// when there is more than `collapsedCount` paragraphs.
// This is the only UI state in this component — purely presentational.

const DishDescription: React.FC<DishDescriptionProps> = ({
  paragraphs,
  readMoreLabel = 'Read more',
  readLessLabel = 'Read less',
  collapsedCount = 1,
}) => {
  const [expanded, setExpanded] = useState(false);

  if (paragraphs.length === 0) return null;

  const hasOverflow = paragraphs.length > collapsedCount;
  const visible = expanded ? paragraphs : paragraphs.slice(0, collapsedCount);

  return (
    <div className="px-4 pt-3 pb-2">
      {/* ── Paragraphs ──────────────────────────────────────────────────── */}
      <div className="flex flex-col gap-3">
        {visible.map((para, i) => (
          <p
            key={i}
            className="text-sm leading-relaxed text-[#424654]"
          >
            {para}
          </p>
        ))}
      </div>

      {/* ── Read more / Read less toggle ────────────────────────────────── */}
      {hasOverflow && (
        <button
          type="button"
          onClick={() => setExpanded(prev => !prev)}
          className="mt-2 flex items-center gap-1 text-xs font-semibold
                     text-[#0040A1] transition-opacity hover:opacity-70 active:opacity-50"
        >
          <span>{expanded ? readLessLabel : readMoreLabel}</span>
          {expanded ? (
            <ChevronUpIcon className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ChevronDownIcon className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>
      )}
    </div>
  );
};

export default DishDescription;
