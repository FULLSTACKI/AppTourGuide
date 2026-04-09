import React from 'react';

// ─── Props ────────────────────────────────────────────────────────────────────

export interface MenuSectionHeaderProps {
  /** Bold heading text, e.g. "Món ăn đg xuất" */
  title: string;
  /** Item count rendered inside a gray pill badge. */
  count: number;
  /** Unit label for the count, e.g. "món" | "items" */
  unit: string;
}

// ─── MenuSectionHeader ────────────────────────────────────────────────────────
//
// Reproduces the section header row from the design:
//
//   Món ăn đg xuất   [6 món]
//   ───────────────────────────
//
// Used by both MenuSection and ComboSection.

const MenuSectionHeader: React.FC<MenuSectionHeaderProps> = ({ title, count, unit }) => (
  <div className="flex items-center justify-between mb-3">
    <h3 className="text-2xl font-extrabold text-[#1A1C1C] leading-tight">{title}</h3>
    <span className="rounded-full bg-[#F3F4F6] px-4 py-2 text-sm font-semibold text-[#424654]">
      {count} {unit}
    </span>
  </div>
);

export default MenuSectionHeader;
