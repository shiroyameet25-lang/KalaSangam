import { AnimatePresence, motion } from 'framer-motion';
import { ProductCard } from './ProductCard';
import { EmptyState } from './EmptyState';
import { Skeleton } from '../ui/Skeleton';
import { EDITORIAL_EASE } from '../common/MotionPrimitives';

export function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-[22px] border border-[#E8E0D4] bg-white">
      <Skeleton className="aspect-[4/3.6] rounded-none" />
      <div className="space-y-3 p-4 sm:p-5">
        <div className="flex justify-between">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-3 w-10" />
        </div>
        <Skeleton className="h-5 w-4/5" />
        <Skeleton className="h-3 w-1/2" />
        <div className="flex items-center justify-between border-t border-[#F2ECE1] pt-3.5">
          <Skeleton className="h-6 w-20" />
          <Skeleton className="h-8 w-16 rounded-full" />
        </div>
      </div>
    </div>
  );
}

export function ProductGrid({
  products,
  loading,
  favorites,
  onToggleFavorite,
  onClearFilters,
  emptyTitle,
  emptyDescription,
}) {
  if (loading) {
    return (
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, idx) => (
          <ProductCardSkeleton key={idx} />
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <EmptyState
        onClearFilters={onClearFilters}
        title={emptyTitle}
        description={emptyDescription}
      />
    );
  }

  return (
    <motion.div
      layout
      className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
    >
      <AnimatePresence mode="popLayout">
        {products.map((product, index) => (
          <motion.div
            key={product.id}
            layout
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{
              duration: 0.35,
              delay: Math.min(index * 0.04, 0.24),
              ease: EDITORIAL_EASE,
            }}
            className="h-full"
          >
            <ProductCard
              product={product}
              isFavorite={favorites.includes(product.slug) || favorites.includes(product.id)}
              onToggleFavorite={onToggleFavorite}
              eager={index < 8}
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </motion.div>
  );
}
