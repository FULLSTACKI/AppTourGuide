import React from 'react';

// ─── Props ────────────────────────────────────────────────────────────────────

interface DishPriceBlockProps {
  /** Base price in the original currency (always shown), e.g. 185000. */
  basePrice: number;
  /** ISO 4217 label shown below the base price, e.g. "VND". */
  baseCurrencyCode: string;
  /**
   * Price already converted to the user's local currency.
   * When `null` the approx chip is hidden entirely.
   */
  convertedPrice: number | null;
  /** ISO 4217 code of the converted price, e.g. "USD". */
  convertedCurrencyCode: string | null;
  /** Display symbol of the converted price, e.g. "$". */
  convertedCurrencySymbol: string | null;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Formats the base price with thousands-separator dots (Vietnamese convention):
 * 185000 → "185.000"
 */
function formatVnd(amount: number): string {
  return amount.toLocaleString('vi-VN');
}

/**
 * Formats the converted price to 2 decimal places:
 * 7.25 → "7.25" | 7.2 → "7.20"
 */
function formatConverted(amount: number, symbol: string): string {
  return `${symbol}${amount.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

// ─── DishPriceBlock ───────────────────────────────────────────────────────────
//
// Layout matches design:
//
//  185.000              ┌──────────┐
//  VND        ≈         │  $7.25   │  (gray rounded chip)
//                       └──────────┘

const DishPriceBlock: React.FC<DishPriceBlockProps> = ({
  basePrice,
  baseCurrencyCode,
  convertedPrice,
  convertedCurrencyCode,
  convertedCurrencySymbol,
}) => {
  const hasConversion =
    convertedPrice !== null &&
    convertedCurrencySymbol !== null;

  return (
    <div className="px-4 pt-5 pb-2 flex items-end justify-between gap-4">

      {/* ── Left: base price ──────────────────────────────────────────── */}
      <div>
        <p className="text-3xl font-extrabold tracking-tight text-[#1A1C1C]">
          {formatVnd(basePrice)}
        </p>
        <p className="mt-0.5 text-xs font-semibold uppercase tracking-widest text-gray-400">
          {baseCurrencyCode}
        </p>
      </div>

      {/* ── Right: converted price chip ───────────────────────────────── */}
      {hasConversion && (
        <div
          className="mb-1 flex items-center gap-1 rounded-xl border border-gray-200
                     bg-gray-50 px-4 py-2 shadow-sm"
          aria-label={`Approximately ${formatConverted(convertedPrice!, convertedCurrencySymbol!)} ${convertedCurrencyCode ?? ''}`}
        >
          {/* Tilde / approx symbol */}
          <span className="text-xs text-gray-400" aria-hidden="true">≈</span>
          <span className="text-sm font-bold text-[#1A1C1C]">
            {formatConverted(convertedPrice!, convertedCurrencySymbol!)}
          </span>
        </div>
      )}
    </div>
  );
};

export default DishPriceBlock;
