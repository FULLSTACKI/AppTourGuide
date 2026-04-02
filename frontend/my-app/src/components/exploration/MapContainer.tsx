import React from 'react';
import type { MapContainerProps, MapMarkerIcon } from './explorationMap.types';

// Camera icon SVG
const CameraIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5 text-white">
    <path d="M12 9a3.75 3.75 0 1 0 0 7.5A3.75 3.75 0 0 0 12 9Z" />
    <path fillRule="evenodd" d="M9.344 3.071a49.52 49.52 0 0 1 5.312 0c.967.052 1.83.585 2.332 1.39l.821 1.317c.24.383.645.643 1.11.71.386.054.77.113 1.152.177 1.432.239 2.429 1.493 2.429 2.909V18a3 3 0 0 1-3 3h-15a3 3 0 0 1-3-3V9.574c0-1.416.997-2.67 2.429-2.909.382-.064.766-.123 1.151-.178a1.56 1.56 0 0 0 1.11-.71l.822-1.315a2.942 2.942 0 0 1 2.332-1.39ZM6.75 12.75a5.25 5.25 0 1 1 10.5 0 5.25 5.25 0 0 1-10.5 0Zm12-1.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Z" clipRule="evenodd" />
  </svg>
);

// Castle / flag icon SVG
const CastleIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5 text-white">
    <path fillRule="evenodd" d="M3 2.25a.75.75 0 0 1 .75.75v.54l1.838-.46a9.75 9.75 0 0 1 6.725.738l.108.054A8.25 8.25 0 0 0 18 4.524l3.11-.732a.75.75 0 0 1 .917.81 47.784 47.784 0 0 0 .005 10.337.75.75 0 0 1-.574.812l-3.114.733a9.75 9.75 0 0 1-6.594-.77l-.108-.054a8.25 8.25 0 0 0-5.69-.625l-2.202.55V21a.75.75 0 0 1-1.5 0V3A.75.75 0 0 1 3 2.25Z" clipRule="evenodd" />
  </svg>
);

// Default / pin icon SVG
const DefaultIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5 text-white">
    <path fillRule="evenodd" d="m11.54 22.351.07.04.028.016a.76.76 0 0 0 .723 0l.028-.015.071-.041a16.975 16.975 0 0 0 1.144-.742 19.58 19.58 0 0 0 2.683-2.282c1.944-2.083 3.205-4.697 3.205-7.327C19.5 6.576 16.182 3 12 3S4.5 6.576 4.5 12.5c0 2.63 1.26 5.244 3.205 7.327a19.58 19.58 0 0 0 2.683 2.282 16.975 16.975 0 0 0 1.144.742ZM12 13.5a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" clipRule="evenodd" />
  </svg>
);

const PinIcon: React.FC<{ icon: MapMarkerIcon }> = ({ icon }) => {
  if (icon === 'camera') return <CameraIcon />;
  if (icon === 'castle') return <CastleIcon />;
  return <DefaultIcon />;
};

const MapContainer: React.FC<MapContainerProps> = ({
  center,
  markers,
  onMarkerPress,
  isLoading = false,
}) => {
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#c8cfd8]">
      {/* Flat map illustration: roads + building blocks */}
      <svg
        className="absolute inset-0 h-full w-full"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
      >
        {/* Building blocks */}
        <rect x="5%" y="8%" width="12%" height="8%" rx="2" fill="#d8dde4" />
        <rect x="20%" y="5%" width="18%" height="6%" rx="2" fill="#dce1e8" />
        <rect x="42%" y="10%" width="14%" height="9%" rx="2" fill="#d8dde4" />
        <rect x="60%" y="6%" width="20%" height="7%" rx="2" fill="#dce1e8" />
        <rect x="8%" y="20%" width="10%" height="12%" rx="2" fill="#d3d9e0" />
        <rect x="22%" y="18%" width="16%" height="10%" rx="2" fill="#dce1e8" />
        <rect x="50%" y="22%" width="12%" height="8%" rx="2" fill="#d3d9e0" />
        <rect x="68%" y="18%" width="16%" height="11%" rx="2" fill="#d8dde4" />
        <rect x="5%" y="38%" width="14%" height="10%" rx="2" fill="#dce1e8" />
        <rect x="24%" y="35%" width="20%" height="12%" rx="2" fill="#d3d9e0" />
        <rect x="50%" y="36%" width="10%" height="8%" rx="2" fill="#dce1e8" />
        <rect x="65%" y="34%" width="18%" height="10%" rx="2" fill="#d8dde4" />
        {/* Roads */}
        <line x1="0" y1="32%" x2="100%" y2="36%" stroke="#b0bac5" strokeWidth="10" />
        <line x1="38%" y1="0" x2="42%" y2="100%" stroke="#b0bac5" strokeWidth="8" />
        <line x1="0" y1="58%" x2="100%" y2="55%" stroke="#b8c2cd" strokeWidth="6" />
        <line x1="68%" y1="0" x2="62%" y2="100%" stroke="#b8c2cd" strokeWidth="6" />
        {/* River accent */}
        <path d="M 75% 0 Q 80% 30% 70% 55% Q 65% 70% 72% 100%" stroke="#8bb8d0" strokeWidth="14" fill="none" opacity="0.6" />
      </svg>

      {/* Orange rounded-square marker pins */}
      {markers.map((m, i) => {
        const leftPct = `${22 + (i * 28) % 50}%`;
        const topPct  = `${18 + (i * 19) % 35}%`;
        const icon: MapMarkerIcon = m.icon ?? 'default';

        return (
          <div
            key={m.placeId}
            className="absolute flex flex-col items-center"
            // eslint-disable-next-line react/forbid-dom-props
            style={{ left: leftPct, top: topPct }}
          >
            <button
              type="button"
              onClick={() => onMarkerPress(m.placeId)}
              className={[
                'flex h-11 w-11 items-center justify-center rounded-[14px] shadow-lg transition active:scale-90',
                m.isActive
                  ? 'bg-orange-500 ring-2 ring-white ring-offset-1 scale-110'
                  : 'bg-orange-500 hover:brightness-110',
              ].join(' ')}
              aria-label={m.label ?? m.placeId}
            >
              <PinIcon icon={icon} />
            </button>

            {/* White label callout beneath pin */}
            {m.label && (
              <div className="mt-1.5 rounded-full bg-white px-3 py-1 shadow-md">
                <span className="whitespace-nowrap text-[11px] font-semibold text-gray-800">
                  {m.label}
                </span>
              </div>
            )}
          </div>
        );
      })}

      {/* Loading overlay */}
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/40 backdrop-blur-sm">
          <svg className="h-8 w-8 animate-spin text-orange-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
          </svg>
        </div>
      )}

      {/* Debug coordinate chip */}
      {center && (
        <div className="absolute bottom-2 left-2 rounded-md bg-black/30 px-2 py-0.5">
          <span className="font-mono text-[9px] text-white">
            {center.lat.toFixed(4)}, {center.lng.toFixed(4)}
          </span>
        </div>
      )}
    </div>
  );
};

export default MapContainer;
