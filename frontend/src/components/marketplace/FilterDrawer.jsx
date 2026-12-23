import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles, X } from 'lucide-react';
import { Button } from '../ui/Button';
import {
  ARTISAN_REGIONS,
  HOME_MARKETPLACE_LOCATIONS,
  MARKETPLACE_CRAFT_TYPES,
  MARKETPLACE_MATERIALS,
  MARKETPLACE_MOQ_FILTERS,
  MARKETPLACE_PRICE_RANGES,
} from '../../data/dummyData';
import { SortDropdown } from './SortDropdown';
import { useLanguage } from '../../hooks/useLanguage';
import { EDITORIAL_EASE } from '../common/MotionPrimitives';
import { cn } from '../../utils/cn';

const AVAILABILITY_OPTIONS = [
  { id: 'all', labelKey: 'catalog.availability.all', fallback: 'All' },
  { id: 'in-stock', labelKey: 'catalog.availability.inStock', fallback: 'In Stock' },
  { id: 'low-stock', labelKey: 'catalog.availability.lowStock', fallback: 'Low Stock' },
  { id: 'out-of-stock', labelKey: 'catalog.availability.outOfStock', fallback: 'Out of Stock' },
];

/**
 * Accessible slide-over / bottom-sheet filter drawer for mobile and tablet screens.
 */
export function FilterDrawer({
  open,
  onClose,
  priceRange,
  onPriceRangeChange,
  region,
  onRegionChange,
  location,
  onLocationChange,
  locationOptions,
  craftType,
  onCraftTypeChange,
  material,
  onMaterialChange,
  moqMax,
  onMoqMaxChange,
  availability,
  onAvailabilityChange,
  bulkOnly,
  onBulkOnlyChange,
  featuredOnly,
  onFeaturedOnlyChange,
  trendingOnly,
  onTrendingOnlyChange,
  sortBy,
  onSortChange,
  onClearAll,
  resultCount,
}) {
  const { t } = useLanguage();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose?.();
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label={t('catalog.filtersTitle', {}, 'Filter products')}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#1E1A16]/45 backdrop-blur-sm"
          />

          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
            className="absolute inset-y-0 right-0 flex w-full max-w-[360px] flex-col border-l border-[#E8E0D4] bg-[#FAF7F2] shadow-[-20px_0_60px_-20px_rgba(30,26,22,0.3)]"
          >
            <div className="flex items-center justify-between border-b border-[#E8E0D4] bg-white px-5 py-4">
              <h3 className="font-display text-xl font-medium text-[#1E1A16]">
                {t('catalog.filtersAndSort', {}, 'Filters & Sort')}
              </h3>
              <button
                type="button"
                onClick={onClose}
                aria-label={t('common.close', {}, 'Close filters')}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E8E0D4] bg-white text-[#52493F] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
              {/* Sort */}
              <div>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A6F62]">
                  {t('catalog.sortBy', {}, 'Sort By')}
                </p>
                <SortDropdown value={sortBy} onChange={onSortChange} />
              </div>

              {/* Quick Toggle Chips */}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onBulkOnlyChange(!bulkOnly)}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition cursor-pointer',
                    bulkOnly
                      ? 'border-[#1F3B34] bg-[#E2ECE8] text-[#1F3B34]'
                      : 'border-[#E2D8C7] bg-white text-[#52493F]'
                  )}
                >
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  {t('catalog.bulkPricingOnly', {}, 'Bulk Pricing')}
                </button>
                <button
                  type="button"
                  onClick={() => onFeaturedOnlyChange(!featuredOnly)}
                  className={cn(
                    'rounded-full border px-3 py-1.5 text-xs font-semibold transition cursor-pointer',
                    featuredOnly
                      ? 'border-[#B8502C] bg-[#FCF4F0] text-[#963E1F]'
                      : 'border-[#E2D8C7] bg-white text-[#52493F]'
                  )}
                >
                  {t('catalog.featuredOnly', {}, 'Featured')}
                </button>
                <button
                  type="button"
                  onClick={() => onTrendingOnlyChange(!trendingOnly)}
                  className={cn(
                    'rounded-full border px-3 py-1.5 text-xs font-semibold transition cursor-pointer',
                    trendingOnly
                      ? 'border-[#7D5B26] bg-[#F4EBD9] text-[#7D5B26]'
                      : 'border-[#E2D8C7] bg-white text-[#52493F]'
                  )}
                >
                  {t('catalog.trendingOnly', {}, 'Trending')}
                </button>
              </div>

              {/* Price Range */}
              <div>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A6F62]">
                  {t('catalog.priceRange', {}, 'Price Range')}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {MARKETPLACE_PRICE_RANGES.map((range) => {
                    const active = priceRange === range.id;
                    return (
                      <button
                        key={range.id}
                        type="button"
                        onClick={() => onPriceRangeChange(range.id)}
                        className={cn(
                          'min-h-[38px] rounded-xl border px-2.5 text-xs font-semibold transition cursor-pointer',
                          active
                            ? 'border-[#1E1A16] bg-[#1E1A16] text-white'
                            : 'border-[#E2D8C7] bg-white text-[#52493F]'
                        )}
                      >
                        {range.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Region */}
              <div>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A6F62]">
                  {t('catalog.regionLabel', {}, 'Region')}
                </p>
                <select
                  value={region}
                  onChange={(e) => onRegionChange(e.target.value)}
                  className="min-h-[42px] w-full rounded-xl border border-[#E2D8C7] bg-white px-3 text-xs font-semibold text-[#1E1A16] focus:border-[#B8502C] focus:outline-none"
                >
                  {ARTISAN_REGIONS.map((reg) => (
                    <option key={reg} value={reg}>
                      {reg}
                    </option>
                  ))}
                </select>
              </div>

              {/* Location / State */}
              <div>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A6F62]">
                  {t('catalog.locationLabel', {}, 'Artisan State')}
                </p>
                <select
                  value={location}
                  onChange={(e) => onLocationChange(e.target.value)}
                  className="min-h-[42px] w-full rounded-xl border border-[#E2D8C7] bg-white px-3 text-xs font-semibold text-[#1E1A16] focus:border-[#B8502C] focus:outline-none"
                >
                  {(locationOptions || HOME_MARKETPLACE_LOCATIONS).map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>

              {/* Craft Type */}
              <div>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A6F62]">
                  {t('catalog.craftType', {}, 'Craft Type')}
                </p>
                <select
                  value={craftType}
                  onChange={(e) => onCraftTypeChange(e.target.value)}
                  className="min-h-[42px] w-full rounded-xl border border-[#E2D8C7] bg-white px-3 text-xs font-semibold text-[#1E1A16] focus:border-[#B8502C] focus:outline-none"
                >
                  {MARKETPLACE_CRAFT_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              {/* Material */}
              <div>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A6F62]">
                  {t('catalog.material', {}, 'Material')}
                </p>
                <select
                  value={material}
                  onChange={(e) => onMaterialChange(e.target.value)}
                  className="min-h-[42px] w-full rounded-xl border border-[#E2D8C7] bg-white px-3 text-xs font-semibold text-[#1E1A16] focus:border-[#B8502C] focus:outline-none"
                >
                  {MARKETPLACE_MATERIALS.map((mat) => (
                    <option key={mat} value={mat}>
                      {mat}
                    </option>
                  ))}
                </select>
              </div>

              {/* MOQ */}
              <div>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A6F62]">
                  {t('catalog.moqLabel', {}, 'Minimum Order Qty')}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {MARKETPLACE_MOQ_FILTERS.map((opt) => {
                    const active = moqMax === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onMoqMaxChange(opt.id)}
                        className={cn(
                          'rounded-full border px-3 py-1.5 text-xs font-medium transition cursor-pointer',
                          active
                            ? 'border-[#1E1A16] bg-[#1E1A16] text-white'
                            : 'border-[#E2D8C7] bg-white text-[#52493F]'
                        )}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Availability */}
              <div>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A6F62]">
                  {t('catalog.availabilityLabel', {}, 'Availability')}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {AVAILABILITY_OPTIONS.map((opt) => {
                    const active = availability === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onAvailabilityChange(opt.id)}
                        className={cn(
                          'rounded-full border px-3 py-1.5 text-xs font-medium transition cursor-pointer',
                          active
                            ? 'border-[#1F3B34] bg-[#E2ECE8] font-semibold text-[#1F3B34]'
                            : 'border-[#E2D8C7] bg-white text-[#52493F]'
                        )}
                      >
                        {t(opt.labelKey, {}, opt.fallback)}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 border-t border-[#E8E0D4] bg-white p-4">
              <Button type="button" variant="outline" size="md" onClick={onClearAll}>
                {t('common.clearAll', {}, 'Clear All')}
              </Button>
              <Button type="button" variant="primary" size="md" onClick={onClose}>
                {t('catalog.showResults', { count: resultCount }, `Show ${resultCount}`)}
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
