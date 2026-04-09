import React from 'react';
import {
  GlobeAltIcon,
  MapIcon,
  ClipboardDocumentListIcon,
} from '@heroicons/react/24/outline';
import type { BottomTab, BottomTabBarProps } from './explorationMap.types';

const TABS: { id: BottomTab; label: string; Icon: React.ComponentType<React.SVGProps<SVGSVGElement>> }[] = [
  { id: 'explore', label: 'Explore', Icon: MapIcon },
  { id: 'translate', label: 'Translate', Icon: GlobeAltIcon },
  { id: 'orders', label: 'Orders', Icon: ClipboardDocumentListIcon },
];

const BottomTabBar: React.FC<BottomTabBarProps> = ({ activeTab, onTabChange }) => {
  return (
    <nav className="flex shrink-0 items-center justify-around border-t border-gray-200 bg-white pb-safe">
      {TABS.map(({ id, label, Icon }) => {
        const isActive = activeTab === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onTabChange(id)}
            className={`flex flex-1 flex-col items-center gap-0.5 py-2 text-xs font-medium transition-colors ${
              isActive ? 'text-[#fe6a34]' : 'text-gray-400'
            }`}
          >
            <Icon className="h-6 w-6" />
            <span>{label}</span>
          </button>
        );
      })}
    </nav>
  );
};

export default BottomTabBar;
