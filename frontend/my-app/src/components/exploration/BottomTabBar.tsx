import React from 'react';
import type { BottomTabBarProps, BottomTab } from './explorationMap.types';

// ─── Tab definitions ──────────────────────────────────────────────────────────

interface TabDef {
  id: BottomTab;
  label: string;
  icon: React.ReactNode;
}

const TABS: TabDef[] = [
  {
    id: 'translate',
    label: 'Translate',
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.75}
        stroke="currentColor"
        className="h-5 w-5"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="m10.5 21 5.25-11.25L21 21m-9-3h7.5M3 5.621a48.474 48.474 0 0 1 6-.371m0 0c1.12 0 2.233.038 3.334.114M9 5.25V3m3.334 2.364C11.176 10.658 7.69 15.08 3 17.502m9.334-12.138c.896.061 1.785.147 2.666.257m-4.589 8.495a18.023 18.023 0 0 1-3.827-5.802"
        />
      </svg>
    ),
  },
  {
    id: 'orders',
    label: 'Orders',
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.75}
        stroke="currentColor"
        className="h-5 w-5"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2"
        />
      </svg>
    ),
  },
];

// ─── Explore compass icon ─────────────────────────────────────────────────────

const CompassIcon: React.FC = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    className="h-7 w-7 text-white"
  >
    <path
      fillRule="evenodd"
      d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25Zm.092 4.56a.75.75 0 0 0-.999.327L9.21 10.71l-3.573 1.538a.75.75 0 0 0 0 1.386l3.573 1.538 1.883 3.573a.75.75 0 0 0 1.386 0l1.883-3.573 3.573-1.538a.75.75 0 0 0 0-1.386L14.36 10.71l-1.883-3.573a.75.75 0 0 0-.385-.327Z"
      clipRule="evenodd"
    />
  </svg>
);

// ─── BottomTabBar ─────────────────────────────────────────────────────────────

const BottomTabBar: React.FC<BottomTabBarProps> = ({ activeTab, onTabChange }) => {
  return (
    <div className="flex w-full items-center bg-white px-2 pb-safe pt-2 shadow-[0_-1px_0_rgba(0,0,0,0.06)]">
      {/* Explore FAB – orange pill button on the left */}
      <div className="flex flex-1 items-center justify-start pl-3">
        <button
          type="button"
          onClick={() => onTabChange('explore')}
          className={[
            'flex flex-col items-center gap-1 rounded-2xl px-5 py-3 transition active:scale-95',
            activeTab === 'explore'
              ? 'bg-orange-500 shadow-lg shadow-orange-300/50'
              : 'bg-orange-500 shadow-lg shadow-orange-300/50',
          ].join(' ')}
          aria-label="Explore"
        >
          <CompassIcon />
          <span className="text-[11px] font-bold text-white">Explore</span>
        </button>
      </div>

      {/* Ghost tabs on the right */}
      <div className="flex flex-1 items-center justify-end gap-2 pr-3">
        {TABS.map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onTabChange(tab.id)}
            className={[
              'flex flex-col items-center gap-1 px-4 py-2 transition active:scale-95',
              activeTab === tab.id ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600',
            ].join(' ')}
            aria-label={tab.label}
          >
            {tab.icon}
            <span className="text-[11px] font-medium">{tab.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default BottomTabBar;
