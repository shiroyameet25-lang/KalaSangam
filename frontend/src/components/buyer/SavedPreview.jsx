import { Link } from 'react-router-dom';
import { ArrowRight, Heart } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { EmptyState } from '../common/EmptyState';
import { FadeUp } from '../common/MotionPrimitives';
import { ProductImage } from '../product/ProductImage';
import { formatINR } from '../../utils/formatters';

export function SavedPreview({ products, onToggleSave }) {
  return (
    <FadeUp className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#963E1F]">
            Your Collection
          </p>
          <h2 className="mt-1 font-display text-2xl font-medium tracking-[-0.02em] text-[#1E1A16] sm:text-[28px]">
            Saved for Later
          </h2>
        </div>
        <Link
          to="/saved"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#963E1F] underline-offset-4 hover:underline"
        >
          <span>View All Saved</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      {products.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Your saved collection is waiting."
          description="Save artisan products you love and come back to them anytime."
          actionLabel="Explore Marketplace →"
          actionTo="/marketplace"
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.slice(0, 4).map((product) => (
            <article
              key={product.id}
              className="group flex flex-col overflow-hidden rounded-[20px] border border-[#E8E0D4] bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#D7CCB9]"
            >
              <Link
                to={`/marketplace/product/${product.id}`}
                className="relative aspect-[4/3.4] overflow-hidden bg-[#F2ECE1]"
              >
                <ProductImage
                  image={product.images?.length ? product.images : product.image}
                  alt={product.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
                <div className="absolute left-3 top-3">
                  <Badge tone="terracotta" className="bg-white/92 backdrop-blur-sm">
                    Saved
                  </Badge>
                </div>
              </Link>

              <div className="flex flex-1 flex-col p-4">
                <Link to={`/marketplace/product/${product.id}`}>
                  <h3 className="font-display text-[17.5px] font-medium leading-snug text-[#1E1A16] group-hover:text-[#963E1F]">
                    {product.name}
                  </h3>
                </Link>
                <Link
                  to={`/artisan/${product.artisanSlug || product.artisanId}`}
                  className="mt-1 truncate text-xs text-[#7A6F62] hover:underline"
                >
                  {product.artisanName || product.artisan}
                </Link>
                <p className="mb-3 mt-2.5 text-base font-semibold text-[#1E1A16]">
                  {formatINR(product.price)}
                </p>

                <div className="mt-auto flex items-center justify-between gap-2 border-t border-[#F2ECE1] pt-3">
                  <Link
                    to={`/marketplace/product/${product.id}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#1F3B34] hover:underline"
                  >
                    <span>View Product</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => onToggleSave(product.id)}
                    aria-label={`Remove ${product.name} from saved`}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-[#B8502C] transition hover:bg-[#FCF4F0] cursor-pointer"
                  >
                    <Heart className="h-4 w-4 fill-[#B8502C]" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </FadeUp>
  );
}
