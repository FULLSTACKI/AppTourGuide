import React from 'react';
import { SpeakerWaveIcon } from '@heroicons/react/24/solid';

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
    <SpeakerWaveIcon className="h-4 w-4" aria-hidden="true" />
    Speaking…
    <span className="text-xs opacity-75">(tap to stop)</span>
  </button>
);

export default SpeakingPill;
