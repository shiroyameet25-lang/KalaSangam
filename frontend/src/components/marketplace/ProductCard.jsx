import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, BadgeCheck, Heart, MapPin, ShoppingCart, Sparkles, Star } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { CraftVisualPlaceholder } from '../common/CraftVisualPlaceholder';
import { useAuth } from '../../context/AuthContext';
import { useCommerce } from '../../context/CommerceContext';
import { getProductPricing } from '../../services/productService';
import { formatINR } from '../../utils/formatters';
import { cn } from '../../utils/cn';
import { useLanguage } from '../../hooks/useLanguage';
import { prefetchRoute } from '../../utils/routePrefetch';

const STATUS_TONE = {
  Published: 'forest',
  'Marketplace Ready': 'forest',
  'High Interest': 'terracotta',
  'Low Stock': 'zari',
  'Out of Stock': 'terracotta',
  New: 'zari',
  Draft: 'neutral',
};

/**
 * Clean, B2B-ready marketplace product card strictly bound to ONE product object.
 * Fallback chain: tries each URL in `product.images`, then falls back strictly
 * to a category-matched `CraftVisualPlaceholder` ("Image unavailable").
 */
export function ProductCard({ product, isFavorite, onToggleFavorite, eager = false }) {
  const { t } = useLanguage();
  const { user, isArtisan } = useAuth();
  const { stockMap, addToCart } = useCommerce();

  const imageList = Array.isArray(product.images)
    ? product.images.filter((src) => typeof src === 'string' && src.trim().length > 0)
    : [];

  const [imgIndex, setImgIndex] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const imageRef = useRef(null);

  useEffect(() => {
    setImgIndex(0);
  }, [product.id, product.images?.[0]]);

  const currentSrc = imageList[imgIndex] || null;

  useEffect(() => {
    const image = imageRef.current;
    setLoaded(Boolean(image?.complete && image.naturalWidth > 0));
  }, [product.id, currentSrc]);

  const detailPath = `/marketplace/product/${product.slug || product.id}`;
  const pricing = getProductPricing(product, stockMap);
  const isOwnProduct = Boolean(
    isArtisan && product.artisanSlug === (user?.artisanSlug || 'meera-devi')
  );

  const handleImageError = () => {
    if (typeof import.meta !== 'undefined' && import.meta.env?.DEV && currentSrc) {
      console.warn('[Marketplace Image Error] Failed to load product image:', {
        id: product.id,
        slug: product.slug,
        url: currentSrc,
      });
    }
    setLoaded(false);
    setImgIndex((prev) => prev + 1);
  };

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[22px] border border-[#E8E0D4] bg-white shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04),0_14px_34px_-22px_rgba(30,26,22,0.12)] transition-all duration-300 ease-out hover:-translate-y-1 hover:border-[#D7CCB9] hover:shadow-[0_24px_50px_-20px_rgba(30,26,22,0.18)]">
      {/* Image Area */}
      <div className="relative aspect-[4/3.4] overflow-hidden bg-[#F2ECE1]">
        <Link
          to={detailPath}
          onMouseEnter={() => prefetchRoute(detailPath)}
          onFocus={() => prefetchRoute(detailPath)}
          className="block h-full w-full"
        >
          {currentSrc ? (
            <img
              ref={imageRef}
              src={currentSrc}
              alt={product.name}
              loading={eager ? 'eager' : 'lazy'}
              decoding={eager ? 'sync' : 'async'}
              onLoad={() => setLoaded(true)}
              onError={handleImageError}
              className={cn(
                'h-full w-full object-cover transition-all duration-700 ease-out group-hover:scale-[1.05]',
                loaded ? 'opacity-100' : 'opacity-0'
              )}
            />
          ) : (
            <CraftVisualPlaceholder
              categoryId={product.categoryId}
              subcategory={product.subcategory}
              productName={product.name}
              state={product.state}
              showPendingLabel={false}
            />
          )}
        </Link>

        <div className="pointer-events-none absolute left-3 top-3">
          {pricing.isOutOfStock ? (
            <Badge tone="terracotta" className="bg-white/95 backdrop-blur-sm">
              {t('product.outOfStock')}
            </Badge>
          ) : (
            <Badge
              tone={STATUS_TONE[product.status] || 'neutral'}
              className="bg-white/92 backdrop-blur-sm"
            >
              {product.status}
            </Badge>
          )}
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.84 }}
          onClick={() => onToggleFavorite?.(product.slug || product.id)}
          aria-pressed={isFavorite}
          aria-label={isFavorite ? `Remove ${product.name} from saved` : `Save ${product.name}`}
          className={cn(
            'absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border bg-white/92 shadow-sm backdrop-blur-sm transition-colors cursor-pointer',
            isFavorite
              ? 'border-[#EBCAB9] text-[#B8502C]'
              : 'border-[#E8E0D4] text-[#52493F] hover:text-[#B8502C]'
          )}
        >
          <Heart
            className={cn('h-4 w-4 transition-transform', isFavorite && 'fill-[#B8502C] scale-110')}
            aria-hidden="true"
          />
        </motion.button>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-[10.5px]">
          <span className="truncate font-semibold uppercase tracking-[0.12em] text-[#B8502C]">
            {product.subcategory || product.categoryShort || product.category}
          </span>
          {product.rating && (
            <span className="inline-flex shrink-0 items-center gap-1 font-medium text-[#52493F]">
              <Star className="h-3 w-3 fill-[#B88B4A] text-[#B88B4A]" aria-hidden="true" />
              {product.rating.toFixed(1)}
            </span>
          )}
        </div>

        <Link to={detailPath} className="mt-1.5">
          <h3 className="line-clamp-2 font-display text-[18px] font-medium leading-snug tracking-[-0.015em] text-[#1E1A16] transition-colors group-hover:text-[#963E1F]">
            {product.name}
          </h3>
        </Link>

        <Link
          to={`/artisan/${product.artisanSlug || product.artisanId || 'meera-devi'}`}
          className="mt-1 inline-flex min-w-0 items-center gap-1 text-xs text-[#7A6F62] hover:text-[#1E1A16] hover:underline"
        >
          <span className="truncate">
            {t('common.by')} {product.artisanName || product.artisan}
          </span>
          {product.artisanVerified && (
            <BadgeCheck
              className="h-3.5 w-3.5 shrink-0 text-[#1F3B34]"
              title="Demo verified artisan profile"
              aria-label="Demo verified artisan profile"
            />
          )}
        </Link>

        {(product.location || product.region) && (
          <p className="mt-0.5 inline-flex items-center gap-1 truncate text-[11px] text-[#7A6F62]">
            <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span className="truncate">
              {product.city && product.state
                ? `${product.city} • ${product.state}`
                : product.location || product.state}
              {product.region ? ` · ${product.region}` : ''}
            </span>
          </p>
        )}

        {/* Clean B2B Price, MOQ & Stock Summary */}
        <div className="mt-3 rounded-2xl border border-[#EFE8DC] bg-[#FBF8F3] px-3 py-2 text-[11.5px]">
          <p className="text-[17px] font-semibold tracking-[-0.02em] text-[#1E1A16]">
            {formatINR(pricing.listedPrice)}{' '}
            <span className="text-xs font-normal text-[#7A6F62]">/ {pricing.unitLabel}</span>
          </p>
          <div className="mt-1 flex flex-wrap items-center justify-between gap-1 text-[11px] text-[#52493F]">
            <span>{t('product.moq')}: <strong>{pricing.moq}</strong></span>
            <span className={cn(pricing.isOutOfStock && 'font-semibold text-[#963E1F]')}>
              {pricing.isOutOfStock
                ? t('product.outOfStock')
                : `${t('product.available')}: ${pricing.availableStock}`}
            </span>
          </div>
          {pricing.hasBulkPricing && !pricing.isOutOfStock && (
            <p className="mt-1 inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#1F3B34]">
              <Sparkles className="h-3 w-3 text-[#B88B4A]" aria-hidden="true" />
              {t('product.bulkPricingAvailable')}
            </p>
          )}
        </div>

        <div className="mt-auto grid grid-cols-2 gap-2 pt-3">
          <Link
            to={detailPath}
            onMouseEnter={() => prefetchRoute(detailPath)}
            onFocus={() => prefetchRoute(detailPath)}
            className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-full border border-[#DFD5C5] bg-white px-2.5 text-[11.5px] font-semibold text-[#1E1A16] transition hover:border-[#1E1A16]"
          >
            <span>{t('common.viewDetails')}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>

          {!isOwnProduct ? (
            <button
              type="button"
              disabled={pricing.isOutOfStock}
              onClick={() => addToCart(product, Math.min(pricing.moq, pricing.availableStock))}
              className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-full bg-[#B8502C] px-2.5 text-[11.5px] font-semibold text-white transition hover:bg-[#963E1F] disabled:cursor-not-allowed disabled:bg-[#D7CCB9] cursor-pointer"
            >
              <ShoppingCart className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{pricing.isOutOfStock ? t('product.outOfStock') : t('product.addToCart')}</span>
            </button>
          ) : (
            <Link
              to="/my-products"
              className="inline-flex min-h-[38px] items-center justify-center rounded-full bg-[#F2F7F4] px-2.5 text-[11.5px] font-semibold text-[#1F3B34]"
            >
              {t('common.manage')}
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
