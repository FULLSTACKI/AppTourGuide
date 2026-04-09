import React, { useEffect, useState, useMemo } from 'react';
import type { DishDto } from '../../types/tour';
import { dishesService } from '../../api/tourService';
import { useCommunicationBillStore } from '../../stores/useCommunicationBillStore';
import { useShallow } from 'zustand/react/shallow';
import { t } from '../../utils/tourLabels';
import MenuSectionHeader from './MenuSectionHeader';

/** Renders converted price prominently with original VND below for transparency. */
const DishPrice: React.FC<{ dish: DishDto; size?: 'sm' | 'base' }> = ({ dish, size = 'sm' }) => {
  const hasConversion = dish.convertedPrice != null && dish.targetCurrencySymbol;
  const mainClass = size === 'base' ? 'text-sm font-bold text-orange-600' : 'text-xs font-bold text-orange-600';

  if (!hasConversion) {
    // Vietnamese user or rate unavailable — show VND only
    return <span className={mainClass}>{dish.basePrice.toLocaleString()}₫</span>;
  }

  return (
    <div className="flex flex-col leading-tight">
      <span className={mainClass}>
        {dish.targetCurrencySymbol}{dish.convertedPrice!.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        <span className="text-[10px] font-normal text-gray-400 ml-1">{dish.targetCurrencyCode}</span>
      </span>
      <span className="text-[10px] text-gray-400">
        {dish.basePrice.toLocaleString()}₫
      </span>
    </div>
  );
};

/** All dietary filter tags available in the UI */
const DIETARY_OPTIONS = [
  'vegetarian', 'vegan', 'glutenFree', 'peanutFree', 'seafood', 'spicy', 'dairyFree',
] as const;

/** Map UI filter keys to backend tag values */
const TAG_MAP: Record<string, string> = {
  vegetarian: 'vegetarian',
  vegan: 'vegan',
  glutenFree: 'gluten-free',
  peanutFree: 'peanut-free',
  seafood: 'seafood',
  spicy: 'spicy',
  dairyFree: 'dairy-free',
};

interface MenuSectionProps {
  placeId: string;
  lang: string;
  /** Called when the user taps a dish card (info area) to open the AboutDish overlay. */
  onAboutDish?: (dish: DishDto) => void;
}

const MenuSection: React.FC<MenuSectionProps> = ({
  placeId,
  lang,
  onAboutDish,
}) => {
  const [items, setItems] = useState<DishDto[]>([]);
  const [recommended, setRecommended] = useState<DishDto[]>([]);
  const [activeFilters, setActiveFilters] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const addItem = useCommunicationBillStore((s) => s.addItem);
  // Extract a stable array of IDs via useShallow (shallow-compares array elements)
  const billIds = useCommunicationBillStore(useShallow((s) => s.items.map((i) => i.id)));
  // Derive the Set in a useMemo so it only recomputes when billIds actually changes
  const billItemIds = useMemo(() => new Set(billIds), [billIds]);

  const handleAddDish = (dish: DishDto) => {
    addItem({
      id: dish.id,
      type: 'dish',
      originalName: dish.originalName,
      translatedName: dish.translatedName || dish.translation?.name || dish.originalName,
      basePrice: dish.basePrice,
      convertedPrice: dish.convertedPrice,
      currencySymbol: dish.targetCurrencySymbol,
      currencyCode: dish.targetCurrencyCode,
      imageUrl: dish.imageUrl,
    });
  };

  const handleAboutDish = (dish: DishDto) => {
    onAboutDish?.(dish);
  };

  // Fetch all dishes + recommended using the Dish endpoints
  useEffect(() => {
    setLoading(true);
    Promise.all([
      dishesService.getByPlace(placeId, lang),
      dishesService.getRecommended(placeId, lang),
    ])
      .then(([all, rec]) => {
        setItems(all);
        setRecommended(rec);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [placeId, lang]);

  const toggleFilter = (key: string) => {
    setActiveFilters(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  // Client-side dietary filtering (exclude items matching selected allergens)
  const filteredItems = useMemo(() => {
    if (activeFilters.size === 0) return items;
    return items.filter(item =>
      Array.from(activeFilters).every(f => !item.dietaryTags.includes(TAG_MAP[f]))
    );
  }, [items, activeFilters]);

  const recommendedIds = useMemo(() => new Set(recommended.map(r => r.id)), [recommended]);

  if (loading) {
    return (
      <div className="mt-4 text-center text-gray-400 text-sm py-6">
        Loading menu…
      </div>
    );
  }

  if (items.length === 0) {
    return null;
  }

  return (
    <div className="mt-32 px-8">
      {/* Section header */}
      <MenuSectionHeader
        title={t(lang, 'smartMenu')}
        count={items.length}
        unit={items.length === 1 ? t(lang, 'item') : t(lang, 'items')}
      />

      {/* ─── Dietary filter chips ─────────────────────────── */}
      <div className="flex flex-wrap gap-2 mb-4">
        {DIETARY_OPTIONS.map(key => {
          const active = activeFilters.has(key);
          return (
            <button
              key={key}
              type="button"
              onClick={() => toggleFilter(key)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors
                ${active
                  ? 'bg-orange-500 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
            >
              {t(lang, key)}
            </button>
          );
        })}
      </div>

      {/* ─── Recommended cross-sell strip ─────────────── */}
      {recommended.length > 0 && activeFilters.size === 0 && (
        <div className="mb-4">
          <p className="text-xs font-semibold text-orange-600 uppercase tracking-wider mb-2">
            {t(lang, 'recommended')}
          </p>
          <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1">
            {recommended.map(dish => (
              <div
                key={dish.id}
                className="flex-shrink-0 w-36 bg-gradient-to-br from-orange-50 to-amber-50 border border-orange-100 rounded-xl p-4 shadow-md"
              >
                {dish.imageUrl ? (
                  <img
                    src={dish.imageUrl}
                    alt={dish.translation?.name ?? ''}
                    className="w-full h-20 object-cover rounded-lg mb-2"
                  />
                ) : (
                  <div className="w-full h-20 bg-orange-100 rounded-lg mb-2 flex items-center justify-center text-2xl">
                    🍽
                  </div>
                )}
                <p className="text-xs font-semibold text-gray-800 truncate">
                  {dish.translation?.name ?? dish.originalName}
                </p>
                <p className="text-[10px] text-gray-400 truncate italic">
                  {dish.originalName}
                </p>
                <div className="mt-1.5">
                  <DishPrice dish={dish} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ─── Dish items grid ──────────────────────────── */}
      {filteredItems.length === 0 ? (
        <div className="text-center text-gray-400 text-sm py-6">
          {t(lang, 'noMatchFilters')}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map(dish => {
            const isRec = recommendedIds.has(dish.id);
            const isAdded = billItemIds.has(dish.id);
            return (
              <div
                key={dish.id}
                className="flex items-center max-w-sm min-w-min gap-3 rounded-xl bg-white p-4 shadow-md border border-gray-100"
              >
                {/* Square thumbnail — tappable to open AboutDish */}
                <button
                  type="button"
                  onClick={() => handleAboutDish(dish)}
                  className="flex items-center gap-3 flex-1 min-w-0 text-left"
                  aria-label={`View details for ${dish.translation?.name ?? dish.originalName}`}
                >
                {dish.imageUrl ? (
                  <img
                    src={dish.imageUrl}
                    alt={dish.translation?.name ?? ''}
                    className="h-[72px] w-[72px] flex-shrink-0 rounded-xl object-cover shadow-sm"
                  />
                ) : (
                  <div className="h-[72px] w-[72px] flex-shrink-0 rounded-xl bg-gray-100 flex items-center justify-center">
                    <span className="text-2xl">🍽</span>
                  </div>
                )}

                {/* Text block */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-[#1A1C1C] leading-snug line-clamp-2">
                    {dish.translation?.name ?? dish.originalName}
                    {isRec && (
                      <span className="ml-1.5 inline-block text-[10px] bg-[#FE6A34] text-white px-1.5 py-0.5 rounded-full">⭐</span>
                    )}
                  </p>
                  {dish.translation?.description && (
                    <p className="mt-0.5 text-xs text-[#424654] line-clamp-2 leading-relaxed">
                      {dish.translation.description}
                    </p>
                  )}
                  <p className="mt-1.5 text-sm font-bold text-[#FE6A34]">
                    {dish.basePrice.toLocaleString()}₫
                    {dish.convertedPrice != null && dish.targetCurrencySymbol && (
                      <span className="ml-1.5 text-xs font-normal text-[#424654]">
                        ≈ {dish.targetCurrencySymbol}{dish.convertedPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    )}
                  </p>
                </div>
                </button>

                {/* Orange circle + button — stopPropagation so dish-card click is not triggered */}
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); handleAddDish(dish); }}
                  aria-label={isAdded ? t(lang, 'added') : t(lang, 'addToBill')}
                  className={[
                    'flex-shrink-0 h-10 w-10 rounded-full flex items-center justify-center',
                    'text-white text-xl font-bold shadow-md transition-all active:scale-90',
                    isAdded
                      ? 'bg-green-500 shadow-green-200'
                      : 'bg-[#FE6A34] shadow-[rgba(254,106,52,0.35)]',
                  ].join(' ')}
                >
                  {isAdded ? '✓' : '+'}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MenuSection;
