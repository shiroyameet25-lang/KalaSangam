import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Flame,
  Gem,
  Hammer,
  Heart,
  Home as HomeIcon,
  Layers,
  MapPin,
  Search,
  SlidersHorizontal,
  Sparkles,
  Trees,
  TrendingUp,
  X,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { CraftVisualPlaceholder } from '../common/CraftVisualPlaceholder';
import { ProductImage } from '../product/ProductImage';
import { useAuth } from '../../context/AuthContext';
import { useCatalog } from '../../context/CatalogContext';
import {
  HOME_MARKETPLACE_CATEGORIES,
  HOME_MARKETPLACE_LOCATIONS,
} from '../../data/dummyData';
import { EDITORIAL_EASE, FadeUp } from '../common/MotionPrimitives';
import { formatINR } from '../../utils/formatters';
import { cn } from '../../utils/cn';
import { useLanguage } from '../../hooks/useLanguage';

const CATEGORY_ICONS = {
  All: Sparkles,
  Handloom: Layers,
  Pottery: Flame,
  Embroidery: Sparkles,
  'Metal Craft': Hammer,
  'Wood Craft': Trees,
  Jewellery: Gem,
  'Home Decor': HomeIcon,
};

const SORT_OPTIONS = [
  { id: 'newest', labelKey: 'marketplace.newest' },
  { id: 'recommended', labelKey: 'marketplace.recommended' },
  { id: 'trending', labelKey: 'marketplace.trending' },
  { id: 'price-low', labelKey: 'marketplace.priceLow' },
  { id: 'price-high', labelKey: 'marketplace.priceHigh' },
];

function TrendIndicator({ label, value }) {
  if (!label) return null;

  if (label === 'Trending') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#1E1A16]/88 px-2.5 py-1 text-[10px] font-semibold text-[#F6DEC0] backdrop-blur-sm">
        <Flame className="h-3 w-3 text-[#E58F5E]" aria-hidden="true" />
        <span>Trending</span>
      </span>
    );
  }

  if (label === 'Rising') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#1F3B34]/88 px-2.5 py-1 text-[10px] font-semibold text-[#D9EFE5] backdrop-blur-sm">
        <TrendingUp className="h-3 w-3" aria-hidden="true" />
        <span>{value || 'Rising'}</span>
      </span>
    );
  }

  if (label === 'Popular') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#FAF7F2]/94 px-2.5 py-1 text-[10px] font-semibold text-[#7D5B26] backdrop-blur-sm">
        <span>★ Popular</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center rounded-full bg-[#FAF7F2]/94 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.06em] text-[#963E1F] backdrop-blur-sm">
      {label}
    </span>
  );
}

function HomeProductCard({ product, isFavorite, onToggleFavorite }) {
  const { t } = useLanguage();
  const detailPath = `/marketplace/product/${product.slug || product.id}`;
  const artisanPath = `/artisan/${product.artisanId || product.artisanSlug}`;

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
      className={cn(
        'group flex h-full flex-col transition-transform duration-300 hover:-translate-y-1',
        product.trending && 'rounded-[22px] bg-white/75 p-2 ring-1 ring-[#E7D8C5]'
      )}
    >
      {/* Image */}
      <div className="relative aspect-[4/3.8] overflow-hidden rounded-[18px] bg-[#EFE8DC]">
        <Link to={detailPath} className="block h-full w-full">
          {product.image ? (
            <ProductImage
              image={product.images?.length ? product.images : product.image}
              alt={product.name}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            />
          ) : (
            <CraftVisualPlaceholder
              categoryId={product.categoryId}
              subcategory={product.subcategory}
              productName={product.name}
              state={product.state}
            />
          )}
        </Link>

        {/* Trend Badge (only when relevant — NOT every product) */}
        {product.trendLabel && (
          <div className="pointer-events-none absolute left-3 top-3">
            <TrendIndicator label={product.trendLabel} value={product.trendValue} />
          </div>
        )}

        {/* Favorite Button */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.86 }}
          onClick={() => onToggleFavorite(product.id)}
          aria-pressed={isFavorite}
          aria-label={isFavorite ? `Remove ${product.name} from saved` : `Save ${product.name}`}
          className={cn(
            'absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border bg-white/92 shadow-sm backdrop-blur-sm transition-colors cursor-pointer',
            isFavorite
              ? 'border-[#EBCAB9] text-[#B8502C]'
              : 'border-[#E8E0D4] text-[#52493F] hover:text-[#B8502C]'
          )}
        >
          <Heart
            className={cn('h-3.5 w-3.5', isFavorite && 'fill-[#B8502C]')}
            aria-hidden="true"
          />
        </motion.button>
      </div>

      {/* Text */}
      <div className={cn('flex flex-1 flex-col pt-3.5', product.trending ? 'px-1.5 pb-1.5' : 'border-b border-[#E6DDD0] pb-4')}>
        <div className="flex items-center justify-between gap-2 text-[10.5px]">
          <span className="font-semibold uppercase tracking-[0.14em] text-[#B8502C]">
            {product.homeCategory || product.category}
          </span>
          {product.trending && product.trendValue && (
            <span className="inline-flex items-center gap-1 font-medium text-[#1F3B34]">
              <span className="hidden h-px w-4 bg-[#1F3B34]/60 sm:inline-block" aria-hidden="true" />
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              {product.trendValue}
            </span>
          )}
        </div>

        <Link to={detailPath} className="mt-1.5 flex items-start justify-between gap-2">
          <h3 className="font-display text-[19px] font-medium leading-snug tracking-[-0.015em] text-[#1E1A16] transition-colors group-hover:text-[#963E1F]">
            {product.name}
          </h3>
          <ArrowUpRight
            className="mt-1 h-4 w-4 shrink-0 text-[#A79B8A] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#B8502C]"
            aria-hidden="true"
          />
        </Link>

        {/* Artisan Identity Link */}
        <Link
          to={artisanPath}
          className="mt-1 inline-flex flex-wrap items-center gap-1 text-xs text-[#7A6F62] transition-colors hover:text-[#1E1A16] hover:underline"
        >
          <span className="font-medium text-[#52493F]">{product.artisanName || product.artisan}</span>
          <span aria-hidden="true">·</span>
          <span>{product.location}</span>
        </Link>

        <div className="mt-auto flex items-baseline justify-between gap-2 pt-3">
          <span className="text-[17px] font-semibold tracking-[-0.02em] text-[#1E1A16]">
            {formatINR(product.price)}
          </span>
          {product.trending && (
            <span className="text-[10.5px] font-medium text-[#963E1F]">
              {t('landing.marketTrendingWeek')}
            </span>
          )}
        </div>
      </div>
    </motion.article>
  );
}

/**
 * Complete, curated "Artisan Marketplace" experience embedded directly inside
 * the KalaSangam Home Page — sharing centralized MARKETPLACE_PRODUCTS data.
 */
export function HomeMarketplaceSection() {
  const { t } = useLanguage();
  const { isArtisan, savedIds, toggleSaved } = useAuth();
  const { products: liveProducts, getArtisanByKey, loading: catalogLoading } = useCatalog();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [location, setLocation] = useState('All India');
  const [sortBy, setSortBy] = useState('newest');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const trendingProducts = useMemo(
    () => liveProducts.filter((p) => p.trending).slice(0, 5),
    [liveProducts]
  );

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = liveProducts.filter((p) => {
      const cat = p.homeCategory || p.category;
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.artisanName || p.artisan).toLowerCase().includes(q) ||
        cat.toLowerCase().includes(q) ||
        (p.location || '').toLowerCase().includes(q) ||
        (p.craftType || '').toLowerCase().includes(q);
      const matchesCategory =
        category === 'All' ||
        cat.toLowerCase().includes(category.toLowerCase()) ||
        (p.category || '').toLowerCase().includes(category.toLowerCase());
      const matchesLocation =
        location === 'All India' ||
        (p.state || '').toLowerCase() === location.toLowerCase() ||
        (p.location || '').toLowerCase().includes(location.toLowerCase());
      return matchesSearch && matchesCategory && matchesLocation;
    });

    const getTimestamp = (item) =>
      Number(item.createdAtMs) || (item.createdAt ? Date.parse(item.createdAt) || 0 : 0);

    const sorted = [...list];
    if (sortBy === 'trending') {
      sorted.sort((a, b) => (b.trending ? 1 : 0) - (a.trending ? 1 : 0) || b.views - a.views);
    } else if (sortBy === 'newest') {
      sorted.sort((a, b) => {
        const diff = getTimestamp(b) - getTimestamp(a);
        if (diff !== 0) return diff;
        return String(b.dbId || b.id).localeCompare(String(a.dbId || a.id));
      });
    } else if (sortBy === 'price-low') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
      sorted.sort((a, b) => b.price - a.price);
    } else {
      sorted.sort((a, b) => b.views * b.rating - a.views * a.rating);
    }
    return sorted;
  }, [liveProducts, search, category, location, sortBy]);

  const featuredArtisan = getArtisanByKey('rameshwar-prajapati');

  const clearFilters = () => {
    setSearch('');
    setCategory('All');
    setLocation('All India');
    setSortBy('newest');
  };

  const hasActiveFilters = search || category !== 'All' || location !== 'All India' || sortBy !== 'newest';

  return (
    <section
      id="home-marketplace"
      aria-labelledby="home-marketplace-heading"
      className="relative bg-[#FAF7F2] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1360px] space-y-14 px-5 sm:px-8 lg:space-y-16">
        {/* 1. Large Editorial Section Introduction */}
        <FadeUp className="flex flex-col items-start justify-between gap-6 border-b border-[#E6DDD0] pb-10 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#B8502C]">
              <span className="h-px w-6 bg-[#B8502C]/65" aria-hidden="true" />
              <span>{t('landing.marketEyebrow')}</span>
            </div>
            <h2
              id="home-marketplace-heading"
              className="mt-4 font-display text-4xl font-medium leading-[1.09] tracking-[-0.025em] text-[#1E1A16] sm:text-5xl lg:text-[54px]"
            >
              {t('landing.marketTitle')}{' '}
              <span className="italic text-[#B8502C]">{t('landing.marketTitleAccent')}</span>
            </h2>
            <p className="mt-4 text-[16.5px] leading-[1.75] text-[#52493F]">
              {t('landing.marketSub')}
            </p>
          </div>

          <div className="flex flex-col items-start gap-2 lg:items-end">
            <Button to="/marketplace" variant="outline" size="md" rightIcon={ArrowRight}>
              {t('landing.marketOpenFull')}
            </Button>
            <p className="text-[11px] text-[#7A6F62]">
              {t('landing.marketTrendsNote')}
            </p>
          </div>
        </FadeUp>

        {/* 10. Horizontal Craft Category Strip */}
        <div className="space-y-5">
          <div
            role="tablist"
            aria-label="Filter crafts by category"
            className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]"
          >
            {HOME_MARKETPLACE_CATEGORIES.map((cat) => {
              const Icon = CATEGORY_ICONS[cat.id] || Sparkles;
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(cat.id)}
                  className={cn(
                    'inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-full border px-4 text-xs font-semibold transition-all cursor-pointer',
                    active
                      ? 'border-[#B8502C] bg-[#B8502C] text-white shadow-[0_8px_20px_-10px_rgba(184,80,44,0.55)]'
                      : 'border-[#E5DCCD] bg-white text-[#52493F] hover:border-[#B8502C]/45 hover:text-[#1E1A16]'
                  )}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t(`marketplace.categories.${cat.id}`, {}, cat.label)}</span>
                </button>
              );
            })}
          </div>

          {/* 2. Premium Control Bar */}
          <div className="flex flex-wrap items-center gap-3">
            <label className="relative min-w-[220px] flex-1">
              <Search
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7A6F62]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t('marketplace.searchPlaceholder')}
                className="min-h-[44px] w-full rounded-full border border-[#DFD5C5] bg-white pl-11 pr-4 text-sm text-[#1E1A16] placeholder:text-[#9A8E7E] focus:border-[#B8502C] focus:outline-none focus:ring-2 focus:ring-[#B8502C]/15"
              />
            </label>

            {/* Desktop selects */}
            <div className="hidden items-center gap-2.5 md:flex">
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                aria-label="Filter by state or region"
                className="min-h-[44px] rounded-full border border-[#DFD5C5] bg-white px-4 text-xs font-semibold text-[#1E1A16] focus:border-[#B8502C] focus:outline-none cursor-pointer"
              >
                {HOME_MARKETPLACE_LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc === 'All India' ? t('marketplace.allIndia') : loc}
                  </option>
                ))}
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort marketplace products"
                className="min-h-[44px] rounded-full border border-[#DFD5C5] bg-white px-4 text-xs font-semibold text-[#1E1A16] focus:border-[#B8502C] focus:outline-none cursor-pointer"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {t('marketplace.sortPrefix')} {t(opt.labelKey)}
                  </option>
                ))}
              </select>
            </div>

            {/* Mobile Filter Drawer button */}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#DFD5C5] bg-white px-4 text-xs font-semibold text-[#1E1A16] md:hidden cursor-pointer"
            >
              <SlidersHorizontal className="h-4 w-4 text-[#B8502C]" aria-hidden="true" />
              <span>{t('marketplace.filters')}</span>
            </button>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#963E1F] hover:underline cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                {t('common.clear')}
              </button>
            )}
          </div>
        </div>

        {/* 5. Trending in the Marketplace (horizontal row) */}
        {!search && category === 'All' && location === 'All India' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#963E1F]">
                  <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                  {t('landing.marketDemoInsights')}
                </p>
                <h3 className="mt-1 font-display text-2xl font-medium tracking-[-0.02em] text-[#1E1A16] sm:text-3xl">
                  {t('landing.marketTrending')}
                </h3>
                <p className="mt-1 text-sm text-[#52493F]">
                  {t('landing.marketTrendingSub')}
                </p>
              </div>
              <span className="text-[11px] text-[#7A6F62]">
                {t('landing.marketSwipeHint')}
              </span>
            </div>

            <div className="-mx-5 flex gap-5 overflow-x-auto px-5 pb-3 [scrollbar-width:none] sm:-mx-0 sm:px-0">
              {trendingProducts.map((product) => {
                const isFav = savedIds.includes(product.id);
                return (
                  <article
                    key={`trend-${product.id}`}
                    className="group w-[262px] shrink-0 overflow-hidden rounded-[22px] border border-[#E6DAC8] bg-white transition hover:-translate-y-1 hover:border-[#D3C1AA] sm:w-[276px] lg:flex-1 lg:min-w-[235px]"
                  >
                    <div className="relative aspect-[4/3.5] overflow-hidden bg-[#EFE8DC]">
                      <Link to={`/marketplace/product/${product.slug || product.id}`} className="block h-full w-full">
                        {product.image ? (
                          <ProductImage
                            image={product.images?.length ? product.images : product.image}
                            alt={product.name}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                          />
                        ) : (
                          <CraftVisualPlaceholder
                            categoryId={product.categoryId}
                            subcategory={product.subcategory}
                            productName={product.name}
                            state={product.state}
                          />
                        )}
                      </Link>
                      <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#1E1A16]/88 px-2.5 py-1 text-[10px] font-semibold text-[#F6DEC0]">
                        <Flame className="h-3 w-3 text-[#E58F5E]" aria-hidden="true" />
                        Trending
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleSaved(product.id)}
                        aria-label={isFav ? 'Remove from saved' : 'Save product'}
                        className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/92 text-[#52493F] cursor-pointer"
                      >
                        <Heart className={cn('h-3.5 w-3.5', isFav && 'fill-[#B8502C] text-[#B8502C]')} />
                      </button>
                    </div>
                    <div className="p-4">
                      <div className="flex items-center justify-between gap-2 text-[10.5px]">
                        <span className="font-semibold text-[#B8502C]">
                          {product.homeCategory}
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold text-[#1F3B34]">
                          <TrendingUp className="h-3 w-3" aria-hidden="true" />
                          {product.trendValue}
                        </span>
                      </div>
                      <Link to={`/marketplace/product/${product.id}`}>
                        <h4 className="mt-1 font-display text-[17.5px] font-medium leading-snug text-[#1E1A16] group-hover:text-[#963E1F]">
                          {product.name}
                        </h4>
                      </Link>
                      <Link
                        to={`/artisan/${product.artisanId}`}
                        className="mt-0.5 block truncate text-xs text-[#7A6F62] hover:underline"
                      >
                        {product.artisanName} · {product.location}
                      </Link>
                      <p className="mt-2.5 text-base font-semibold text-[#1E1A16]">
                        {formatINR(product.price)}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* 6. Complete "Explore Artisan Products" Grid */}
        <div className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h3 className="font-display text-2xl font-medium tracking-[-0.02em] text-[#1E1A16] sm:text-3xl">
                {t('landing.marketExploreProducts')}
              </h3>
              <p className="mt-1 text-sm text-[#52493F]">
                {t('landing.marketShowingCount', {
                  count: filteredProducts.length,
                  unit: filteredProducts.length === 1 ? t('common.listing') : t('common.listings'),
                })}
              </p>
            </div>
          </div>

          {catalogLoading ? (
            <div className="grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-80 animate-pulse rounded-[20px] bg-[#EFE8DC]" />
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="rounded-[24px] border border-dashed border-[#D7CCB9] bg-[#FBF8F3] px-6 py-14 text-center">
              <p className="font-display text-2xl font-medium text-[#1E1A16]">
                {t('marketplace.noMatches')}
              </p>
              <p className="mt-2 text-sm text-[#52493F]">
                {t('landing.marketNoMatchSub')}
              </p>
              <Button type="button" variant="outline" size="sm" onClick={clearFilters} className="mt-5">
                {t('marketplace.resetFilters')}
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredProducts.slice(0, 16).map((product) => (
                <HomeProductCard
                  key={product.id}
                  product={product}
                  isFavorite={savedIds.includes(product.id)}
                  onToggleFavorite={toggleSaved}
                />
              ))}
            </div>
          )}
        </div>

        {/* 11. Featured Artisan Editorial Split Block */}
        {featuredArtisan && featuredArtisan.heroImage && (
          <FadeUp>
            <div className="grid items-center gap-8 overflow-hidden rounded-[28px] border border-[#E5D8C5] bg-[#F5EFE4] lg:grid-cols-12 lg:gap-12">
              <div className="aspect-[4/3] overflow-hidden bg-[#EAE0D0] lg:col-span-6 lg:aspect-auto lg:h-full">
                <img
                  src={featuredArtisan.heroImage}
                  alt={`${featuredArtisan.name} — ${featuredArtisan.craft}`}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="p-7 sm:p-10 lg:col-span-6 lg:py-12 lg:pr-12">
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B8502C]">
                  {t('landing.marketFeaturedArtisan')}
                </p>
                <h3 className="mt-3 font-display text-3xl font-medium tracking-[-0.025em] text-[#1E1A16] sm:text-4xl">
                  {featuredArtisan.name}
                </h3>
                <p className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-[#52493F]">
                  <span className="font-medium text-[#1E1A16]">{featuredArtisan.craft}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-[#B8502C]" aria-hidden="true" />
                    {featuredArtisan.location}
                  </span>
                </p>
                <p className="mt-5 text-[15.5px] leading-[1.78] text-[#52493F]">
                  {featuredArtisan.story}
                </p>
                <div className="mt-7">
                  <Button
                    to={`/artisan/${featuredArtisan.id}`}
                    variant="secondary"
                    size="md"
                    rightIcon={ArrowRight}
                  >
                    {t('landing.marketViewProfile')}
                  </Button>
                </div>
              </div>
            </div>
          </FadeUp>
        )}

        {/* 12. Subtle Marketplace Opportunity Banner */}
        <FadeUp>
          <div className="flex flex-col items-start justify-between gap-5 rounded-[24px] border border-[#E6D5C4] bg-[#FCF4F0] px-7 py-8 sm:flex-row sm:items-center sm:px-10">
            <div>
              <h3 className="font-display text-2xl font-medium text-[#1E1A16] sm:text-3xl">
                {t('landing.marketSellPrompt')}
              </h3>
              <p className="mt-1.5 text-sm text-[#52493F] sm:text-[15px]">
                {t('landing.marketSellSub')}
              </p>
            </div>
            <Button
              to={isArtisan ? '/add-product' : '/signup/artisan'}
              variant="primary"
              size="md"
              rightIcon={ArrowRight}
              className="shrink-0"
            >
              {t('landing.marketStartSelling')}
            </Button>
          </div>
        </FadeUp>
      </div>

      {/* Mobile Filters Drawer Modal */}
      <Modal
        open={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
        title={t('landing.marketFilterTitle')}
        description={t('landing.marketFilterDesc')}
      >
        <div className="space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-[#1E1A16]">{t('landing.marketLocationLabel')}</span>
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="min-h-[44px] w-full rounded-2xl border border-[#D7CCB9] bg-white px-4 text-sm text-[#1E1A16]"
            >
              {HOME_MARKETPLACE_LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc === 'All India' ? t('marketplace.allIndia') : loc}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-[#1E1A16]">{t('landing.marketSortLabel')}</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="min-h-[44px] w-full rounded-2xl border border-[#D7CCB9] bg-white px-4 text-sm text-[#1E1A16]"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {t(opt.labelKey)}
                </option>
              ))}
            </select>
          </label>

          <div className="flex gap-2.5 pt-2">
            <Button
              type="button"
              variant="primary"
              size="md"
              className="w-full"
              onClick={() => setMobileFiltersOpen(false)}
            >
              {t('landing.marketApplyFilters')}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={() => {
                clearFilters();
                setMobileFiltersOpen(false);
              }}
            >
              {t('common.reset')}
            </Button>
          </div>
        </div>
      </Modal>
    </section>
  );
}
