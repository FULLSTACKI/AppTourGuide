import React from 'react';
import {
  ClockIcon,
  CurrencyDollarIcon,
  WifiIcon,
  PhoneIcon,
  GlobeAltIcon,
} from '@heroicons/react/24/outline';
import type { FacilityItem } from './AboutPlaceProps';

// ─── Icon resolver ────────────────────────────────────────────────────────────

const FacilityIcon: React.FC<{ icon: FacilityItem['icon'] }> = ({ icon }) => {
  const cls = 'h-4 w-4 shrink-0 text-[#0040A1]';
  switch (icon) {
    case 'clock':    return <ClockIcon className={cls} aria-hidden="true" />;
    case 'currency': return <CurrencyDollarIcon className={cls} aria-hidden="true" />;
    case 'wifi':     return <WifiIcon className={cls} aria-hidden="true" />;
    case 'phone':    return <PhoneIcon className={cls} aria-hidden="true" />;
    case 'globe':    return <GlobeAltIcon className={cls} aria-hidden="true" />;
    // 'parking' falls through to default — extend with a custom SVG if needed
    default:         return <GlobeAltIcon className={cls} aria-hidden="true" />;
  }
};

// ─── Props ────────────────────────────────────────────────────────────────────

interface PlaceFacilitiesProps {
  facilities: FacilityItem[];
}

// ─── PlaceFacilities ──────────────────────────────────────────────────────────
//
// Renders facility items in a responsive 2-column grid.
// Each cell: icon + label (small gray) + value (bold dark).
//
//  ┌──────────────────┬──────────────────┐
//  │ ⏰ Hours          │ 💵 Range         │
//  │  5PM – 2AM       │  100k – 500k     │
//  └──────────────────┴──────────────────┘

const PlaceFacilities: React.FC<PlaceFacilitiesProps> = ({ facilities }) => {
  if (facilities.length === 0) return null;

  return (
    <div className="mx-4 mt-4 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
      <div className="grid grid-cols-2 divide-x divide-y divide-gray-100">
        {facilities.map((item, index) => (
          <div
            key={item.id}
            /* Remove top divide on the first row */
            className={[
              'flex flex-col gap-1 px-4 py-4',
              index < 2 ? 'border-t-0' : '',
            ].join(' ')}
          >
            {/* Icon + label row */}
            <div className="flex items-center gap-1.5">
              <FacilityIcon icon={item.icon} />
              <span className="text-xs font-semibold text-[#0040A1]">
                {item.label}
              </span>
            </div>

            {/* Value */}
            <span className="text-sm font-bold text-[#1A1C1C]">
              {item.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PlaceFacilities;
