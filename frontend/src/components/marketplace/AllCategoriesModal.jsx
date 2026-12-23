import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Briefcase,
  ChevronRight,
  Compass,
  Flame,
  Gem,
  Gift,
  Hammer,
  Home,
  Layers,
  Palette,
  ShoppingBasket,
  Sparkles,
  Trees,
  X,
} from 'lucide-react';
import { CATEGORIES } from '../../data/categories';
import { PRODUCTS } from '../../data/products';
import { useLanguage } from '../../hooks/useLanguage';
import { EDITORIAL_EASE } from '../common/MotionPrimitives';
import { cn } from '../../utils/cn';

const ICONS = {
  Layers,
  Sparkles,
  Flame,
  Trees,
  Hammer,
  Gem,
  ShoppingBasket,
  Briefcase,
  Palette,
  Home,
  Gift,
  Compass,
};

/**
 * Complete category & subcategory browser modal for KalaSangam Marketplace.
 */
export function AllCategoriesModal({
  open,
  onClose,
  selectedCategory,
  selectedSubcategory,
  onSelectCategory,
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

  const handlePick = (categoryName, subcategory = 'All') => {
    onSelectCategory(categoryName, subcategory);
    onClose?.();
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label={t('catalog.allCategoriesTitle', {}, 'Browse All Craft Categories')}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#1E1A16]/50 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, y: 36, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
            className="relative flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-t-[28px] border border-[#E8E0D4] bg-[#FAF7F2] shadow-2xl sm:rounded-[28px]"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-4 border-b border-[#E8E0D4] bg-white px-5 py-4 sm:px-7">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B8502C]">
                  {t('catalog.categoriesEyebrow', {}, 'Complete Craft Taxonomy')}
                </p>
                <h2 className="mt-0.5 font-display text-2xl font-medium text-[#1E1A16]">
                  {t('catalog.allCategoriesTitle', {}, 'Browse All Categories')}
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handlePick('All', 'All')}
                  className="hidden rounded-full border border-[#DFD5C5] bg-[#FAF7F2] px-3.5 py-1.5 text-xs font-semibold text-[#1E1A16] transition hover:border-[#B8502C] hover:text-[#963E1F] sm:inline-flex cursor-pointer"
                >
                  {t('catalog.viewAllProducts', {}, 'All Products')} ({PRODUCTS.length})
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={t('common.close', {}, 'Close')}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E8E0D4] bg-white text-[#52493F] transition hover:border-[#1E1A16] hover:text-[#1E1A16] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Categories Grid */}
            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-7">
              <div className="grid gap-4 md:grid-cols-2">
                {CATEGORIES.map((cat) => {
                  const Icon = ICONS[cat.icon] || Sparkles;
                  const count = PRODUCTS.filter((p) => p.categoryId === cat.id).length;
                  const isActive = selectedCategory === cat.name;

                  return (
                    <div
                      key={cat.id}
                      className={cn(
                        'rounded-[22px] border bg-white p-4 transition-colors sm:p-5',
                        isActive ? 'border-[#B8502C] bg-[#FFFBF8]' : 'border-[#E8E0D4] hover:border-[#D7CCB9]'
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => handlePick(cat.name, 'All')}
                        className="flex w-full items-start justify-between gap-3 text-left cursor-pointer group"
                      >
                        <div className="flex items-start gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#F7E6DE] text-[#B8502C]">
                            <Icon className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
                          </span>
                          <div>
                            <h3 className="font-display text-lg font-medium text-[#1E1A16] group-hover:text-[#963E1F]">
                              {cat.name}
                            </h3>
                            <p className="mt-0.5 text-xs text-[#7A6F62]">
                              {count} {count === 1 ? t('common.product') : t('common.products')}
                            </p>
                          </div>
                        </div>
                        <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-[#9C9182] transition group-hover:translate-x-0.5 group-hover:text-[#B8502C]" />
                      </button>

                      <p className="mt-2.5 text-xs leading-relaxed text-[#52493F]">
                        {cat.description}
                      </p>

                      <div className="mt-3.5 flex flex-wrap gap-1.5">
                        {cat.subcategories.map((sub) => {
                          const subActive = isActive && selectedSubcategory === sub;
                          const subCount = PRODUCTS.filter(
                            (p) => p.categoryId === cat.id && p.subcategory === sub
                          ).length;
                          return (
                            <button
                              key={sub}
                              type="button"
                              onClick={() => handlePick(cat.name, sub)}
                              className={cn(
                                'rounded-full border px-2.5 py-1 text-[11px] font-medium transition cursor-pointer',
                                subActive
                                  ? 'border-[#1E1A16] bg-[#1E1A16] text-white'
                                  : 'border-[#E8E0D4] bg-[#FAF7F2] text-[#52493F] hover:border-[#B8502C] hover:text-[#963E1F]'
                              )}
                            >
                              {sub}{' '}
                              <span className={subActive ? 'text-white/75' : 'text-[#8C8072]'}>
                                ({subCount})
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
