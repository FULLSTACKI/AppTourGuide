import React, { useState } from 'react';
import { ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/24/outline';

// ─── Props ────────────────────────────────────────────────────────────────────

interface PlaceDescriptionProps {
  /** Blue bold section heading, e.g. "Historical Context". */
  title: string;
  /** Body copy displayed below the heading. */
  description: string;
  /** "Read more" label — localised by the parent. */
  readMoreLabel?: string;
  /** "Read less" label — localised by the parent. */
  readLessLabel?: string;
}

// ─── PlaceDescription ─────────────────────────────────────────────────────────
//
// Renders a section title (blue, bold) + a collapsible body text block.
// Collapsed at 4 lines by default; a "Read more / Read less" toggle expands it.
// This is the only UI state this "dumb" component owns.

const PlaceDescription: React.FC<PlaceDescriptionProps> = ({
  title,
  description,
  readMoreLabel = 'Read more',
  readLessLabel = 'Read less',
}) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="px-4 pt-5 pb-2">
      {/* ── Section title ─────────────────────────────────────────────── */}
      <h2 className="mb-2 text-base font-bold text-[#0040A1]">{title}</h2>

      {/* ── Body text ─────────────────────────────────────────────────── */}
      <p
        className={[
          'text-sm leading-relaxed text-[#424654] transition-all',
          expanded ? '' : 'line-clamp-5',
        ].join(' ')}
      >
        {description}
      </p>

      {/* ── Read more / Read less toggle ──────────────────────────────── */}
      <button
        type="button"
        onClick={() => setExpanded(prev => !prev)}
        aria-expanded={expanded}
        className="mt-1.5 flex items-center gap-1 text-xs font-semibold
                   text-[#0040A1] transition-opacity hover:opacity-70 active:opacity-50"
      >
        <span>{expanded ? readLessLabel : readMoreLabel}</span>
        {expanded ? (
          <ChevronUpIcon className="h-3.5 w-3.5" aria-hidden="true" />
        ) : (
          <ChevronDownIcon className="h-3.5 w-3.5" aria-hidden="true" />
        )}
      </button>
    </div>
  );
};

export default PlaceDescription;
