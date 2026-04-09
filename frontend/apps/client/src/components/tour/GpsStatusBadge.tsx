import React from 'react';

// ─── Props ────────────────────────────────────────────────────────────────────

export interface GpsStatusBadgeProps {
  /** Whether the GPS watchPosition is actively receiving fixes. */
  isTracking: boolean;
  /** The last geolocation error message, or null when there is none. */
  error: string | null;
}

// ─── GpsStatusBadge ───────────────────────────────────────────────────────────

/**
 * Small pill overlay shown on the map.
 * - Green pulsing dot  → GPS active
 * - Yellow pulsing dot → acquiring fix
 * - Red dot            → error (message truncated)
 */
const GpsStatusBadge: React.FC<GpsStatusBadgeProps> = ({ isTracking, error }) => (
  <div
    className="absolute left-4 top-4 z-40 mt-15 flex items-center gap-2 rounded-xl
               bg-white/90 px-3 py-2 text-sm font-medium shadow-lg backdrop-blur-sm"
    role="status"
    aria-live="polite"
  >
    {isTracking ? (
      <>
        <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" aria-hidden="true" />
        <span className="text-green-700">GPS Active</span>
      </>
    ) : error ? (
      <>
        <span className="h-2 w-2 rounded-full bg-red-500" aria-hidden="true" />
        <span className="text-red-600 max-w-[180px] truncate">{error}</span>
      </>
    ) : (
      <>
        <span className="h-2 w-2 rounded-full bg-yellow-500 animate-pulse" aria-hidden="true" />
        <span className="text-yellow-700">Acquiring GPS…</span>
      </>
    )}
  </div>
);

export default GpsStatusBadge;
