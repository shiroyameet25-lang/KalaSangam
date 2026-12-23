import { Link } from 'react-router-dom';
import { ProductCard } from '../marketplace/ProductCard';
import { FadeUp } from '../common/MotionPrimitives';

export function RecentlyViewed({ products, savedIds, onToggleSave }) {
  if (!products.length) return null;

  return (
    <FadeUp className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#7D5B26]">
            Continue Exploring
          </p>
          <h2 className="mt-1 font-display text-2xl font-medium tracking-[-0.02em] text-[#1E1A16] sm:text-[28px]">
            Recently Viewed
          </h2>
        </div>
        <Link
          to="/marketplace"
          className="text-xs font-semibold text-[#1F3B34] underline-offset-4 hover:underline"
        >
          Browse Marketplace →
        </Link>
      </div>

      <div className="-mx-5 flex gap-4 overflow-x-auto px-5 pb-3 [scrollbar-width:none] sm:-mx-0 sm:px-0">
        {products.slice(0, 5).map((product) => (
          <div key={product.id} className="w-[248px] shrink-0 sm:w-[260px] lg:flex-1 lg:min-w-[228px]">
            <ProductCard
              product={product}
              isFavorite={savedIds.includes(product.id)}
              onToggleFavorite={onToggleSave}
            />
          </div>
        ))}
      </div>
    </FadeUp>
  );
}
