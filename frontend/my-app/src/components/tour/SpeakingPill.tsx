import React from 'react';

// ─── Props ────────────────────────────────────────────────────────────────────

export interface SpeakingPillProps {
  /** Called when the user taps the pill to stop the current narration. */
  onStop: () => void;
}

// ─── SpeakingPill ─────────────────────────────────────────────────────────────

/**
 * Floating pill that pulses while the Web Speech API is narrating.
 * Tapping it cancels the current utterance.
 */
const SpeakingPill: React.FC<SpeakingPillProps> = ({ onStop }) => (
  <button
    type="button"
    onClick={onStop}
    className="absolute left-4 top-16 z-[1000] flex items-center gap-2 rounded-full
               bg-[#fe6a34] px-4 py-2.5 text-sm font-semibold text-white shadow-lg
               animate-pulse transition-colors hover:bg-[#e55a28]"
    aria-label="Stop narration"
  >
    {/* Speaker/sound icon */}
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path d="M13.5 4.06c0-1.336-1.616-2.005-2.56-1.06l-4.5 4.5H4.508c-1.141 0-2.318.664-2.66 1.905A9.76 9.76 0 0 0 1.5 12c0 .898.121 1.768.35 2.595.341 1.24 1.518 1.905 2.659 1.905h1.93l4.5 4.5c.945.945 2.561.276 2.561-1.06V4.06ZM18.584 5.106a.75.75 0 0 1 1.06 0c3.808 3.807 3.808 9.98 0 13.788a.75.75 0 0 1-1.06-1.06 8.25 8.25 0 0 0 0-11.668.75.75 0 0 1 0-1.06Z" />
      <path d="M15.932 7.757a.75.75 0 0 1 1.061 0 6 6 0 0 1 0 8.486.75.75 0 0 1-1.06-1.061 4.5 4.5 0 0 0 0-6.364.75.75 0 0 1 0-1.06Z" />
    </svg>
    Speaking…
    <span className="text-xs opacity-75">(tap to stop)</span>
  </button>
);

export default SpeakingPill;
