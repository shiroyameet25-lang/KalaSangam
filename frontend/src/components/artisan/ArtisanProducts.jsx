import { ArrowRight } from 'lucide-react';
import { ProductCard } from '../marketplace/ProductCard';
import { Button } from '../ui/Button';
import { StaggerGroup, StaggerItem } from '../common/MotionPrimitives';

/**
 * Showcases 6 products reusing the existing Marketplace ProductCard (no duplicate design).
 */
export function ArtisanProducts({
  shortName,
  products,
  favorites,
  onToggleFavorite,
}) {
  return (
    <section
      id="artisan-products"
      aria-labelledby="artisan-products-heading"
      className="scroll-mt-24 space-y-5"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1F3B34]">
            Storefront Showcase
          </p>
          <h2
            id="artisan-products-heading"
            className="mt-1 font-display text-2xl font-medium tracking-[-0.02em] text-[#1E1A16] sm:text-[28px]"
          >
            Products by {shortName}
          </h2>
        </div>

        <Button to="/marketplace" variant="outline" size="sm" rightIcon={ArrowRight}>
          View All Products
        </Button>
      </div>

      <StaggerGroup stagger={0.06} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => (
          <StaggerItem key={product.id} className="h-full">
            <ProductCard
              product={product}
              isFavorite={favorites.includes(product.id)}
              onToggleFavorite={onToggleFavorite}
            />
          </StaggerItem>
        ))}
      </StaggerGroup>
    </section>
  );
}
