import React from 'react';
import { PaperAirplaneIcon } from '@heroicons/react/24/solid';

// ─── Props ────────────────────────────────────────────────────────────────────

interface NavigateCtaProps {
  /** Button label — localised by the parent. */
  label: string;
  /** Called when the user taps the button. */
  onNavigate: () => void;
}

// ─── NavigateCta ──────────────────────────────────────────────────────────────
//
// Full-width orange pill button with a navigation arrow icon — matches the
// "Navigate to Entrance" CTA in the design.

const NavigateCta: React.FC<NavigateCtaProps> = ({ label, onNavigate }) => (
  <div className="px-4 pt-3 pb-1">
    <button
      type="button"
      onClick={onNavigate}
      aria-label={label}
      className="flex w-full items-center justify-center gap-2.5 rounded-2xl
                 bg-[#FE6A34] py-4 shadow-lg shadow-[rgba(254,106,52,0.35)]
                 transition-all active:scale-[0.98] hover:bg-[#e85e2a]"
    >
      {/* Rotated paper-plane icon mimics the diagonal arrow in the design */}
      <PaperAirplaneIcon
        className="h-5 w-5 -rotate-45 text-white"
        aria-hidden="true"
      />
      <span className="text-base font-bold text-white">{label}</span>
    </button>
  </div>
);

export default NavigateCta;
