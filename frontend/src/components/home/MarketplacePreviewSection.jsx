import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import { Button } from '../ui/Button';
import { CraftVisualPlaceholder } from '../common/CraftVisualPlaceholder';
import { ProductImage } from '../product/ProductImage';
import { useCatalog } from '../../context/CatalogContext';
import { FadeUp, StaggerGroup, StaggerItem } from '../common/MotionPrimitives';
import { formatINR } from '../../utils/formatters';

/**
 * Editorial Marketplace Preview reading live products from KalaBackend.
 */
export function MarketplacePreviewSection() {
  const { products, getArtisanByKey, loading } = useCatalog();
  const showcase = products.slice(0, 6);

  return (
    <section
      aria-labelledby="marketplace-preview-heading"
      className="relative bg-[#FAF7F2] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <FadeUp className="max-w-2xl">
            <div className="inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#B8502C]">
              <span className="h-px w-6 bg-[#B8502C]/65" aria-hidden="true" />
              <span>Marketplace Preview</span>
            </div>
            <h2
              id="marketplace-preview-heading"
              className="mt-4 font-display text-3xl font-medium leading-[1.12] tracking-[-0.025em] text-[#1E1A16] sm:text-4xl lg:text-[44px]"
            >
              Handmade crafts, ready to meet wider buyers
            </h2>
            <p className="mt-3 text-[16px] leading-[1.7] text-[#52493F]">
              Every listing brings together clean photography, honest craft details, and
              artisan attribution in one dignified destination.
            </p>
          </FadeUp>

          <Button to="/marketplace" variant="outline" size="md" rightIcon={ArrowRight}>
            Explore the Marketplace
          </Button>
        </div>

        {loading ? (
          <div className="mt-12 grid gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-80 animate-pulse rounded-[22px] bg-[#EFE8DC]" />
            ))}
          </div>
        ) : (
          <StaggerGroup
            stagger={0.06}
            className="mt-12 grid gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3"
          >
            {showcase.map((product) => {
              const location =
                product.location || getArtisanByKey(product.artisanSlug)?.location || 'India';
              return (
                <StaggerItem key={product.dbId || product.id} className="h-full">
                  <Link
                    to={`/marketplace/product/${product.slug || product.id}`}
                    className="group flex h-full flex-col"
                  >
                    <div className="relative aspect-[4/3.6] overflow-hidden rounded-[22px] bg-[#EFE8DC]">
                      {product.image ? (
                        <ProductImage
                          image={product.images?.length ? product.images : product.image}
                          alt={product.name}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                        />
                      ) : (
                        <CraftVisualPlaceholder
                          categoryId={product.categoryId}
                          subcategory={product.subcategory}
                          productName={product.name}
                          state={product.state}
                        />
                      )}
                      <span className="absolute left-3.5 top-3.5 rounded-full bg-[#FAF7F2]/92 px-3 py-1 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#1E1A16] backdrop-blur-sm">
                        {product.homeCategory || product.category}
                      </span>
                    </div>

                    <div className="mt-4 flex flex-1 flex-col border-b border-[#E8E0D4] pb-4">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-display text-[21px] font-medium leading-snug tracking-[-0.015em] text-[#1E1A16] transition-colors group-hover:text-[#963E1F]">
                          {product.name}
                        </h3>
                        <span className="shrink-0 text-[17px] font-semibold tracking-[-0.02em] text-[#1E1A16]">
                          {formatINR(product.price)}
                        </span>
                      </div>

                      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2 text-xs text-[#7A6F62]">
                        <span className="font-medium text-[#52493F]">{product.craftType}</span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                          {location}
                        </span>
                      </div>
                    </div>
                  </Link>
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        )}

        <p className="mt-8 text-center text-xs text-[#7A6F62]">
          Live catalog synced from KalaBackend.
        </p>
      </div>
    </section>
  );
}
