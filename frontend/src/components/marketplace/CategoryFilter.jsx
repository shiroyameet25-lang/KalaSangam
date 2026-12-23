import { motion } from 'framer-motion';
import { LayoutGrid } from 'lucide-react';
import { CATEGORIES } from '../../data/categories';
import { useLanguage } from '../../hooks/useLanguage';
import { cn } from '../../utils/cn';

/**
 * Horizontally scrollable category chips with smooth animated active state
 * plus a "View All Categories" button opening the full subcategory browser.
 */
export function CategoryFilter({ selected, onSelect, onOpenAllCategories }) {
  const { t } = useLanguage();

  const items = [
    { id: 'all', value: 'All', label: t('catalog.categories.all', {}, 'All') },
    ...CATEGORIES.map((cat) => ({
      id: cat.id,
      value: cat.name,
      label: t(cat.i18nKey, {}, cat.shortName),
    })),
  ];

  return (
    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
      <nav
        aria-label="Filter by craft category"
        className="-mx-4 flex-1 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0"
      >
        <div className="inline-flex min-w-max items-center gap-2">
          {items.map((item) => {
            const active = selected === item.value;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(item.value)}
                aria-pressed={active}
                className={cn(
                  'relative min-h-[38px] shrink-0 rounded-full px-3.5 text-xs font-semibold whitespace-nowrap transition-colors sm:text-[13px] cursor-pointer',
                  active
                    ? 'text-white'
                    : 'border border-[#E8E0D4] bg-white text-[#52493F] hover:border-[#D7CCB9] hover:text-[#1E1A16]'
                )}
              >
                {active && (
                  <motion.span
                    layoutId="marketplace-category-pill"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#1E1A16] shadow-[0_6px_16px_-6px_rgba(30,26,22,0.45)]"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {onOpenAllCategories && (
        <button
          type="button"
          onClick={onOpenAllCategories}
          className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 self-start rounded-full border border-[#D7CCB9] bg-[#FAF3E8] px-4 text-xs font-semibold text-[#963E1F] transition hover:border-[#B8502C] hover:bg-[#F7E6DE] sm:self-auto cursor-pointer"
        >
          <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t('catalog.viewAllCategories', {}, 'View All Categories')}</span>
        </button>
      )}
    </div>
  );
}
