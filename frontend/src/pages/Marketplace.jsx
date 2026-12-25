import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  Gift,
  Lamp,
  MapPin,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { SmartShell } from '../components/layout/SmartShell';
import { MarketplaceHeader } from '../components/marketplace/MarketplaceHeader';
import { MarketplaceStats } from '../components/marketplace/MarketplaceStats';
import { CategoryFilter } from '../components/marketplace/CategoryFilter';
import { AllCategoriesModal } from '../components/marketplace/AllCategoriesModal';
import { SortDropdown } from '../components/marketplace/SortDropdown';
import { FilterDrawer } from '../components/marketplace/FilterDrawer';
import { ProductGrid } from '../components/marketplace/ProductGrid';
import { ProductCard } from '../components/marketplace/ProductCard';
import { FamousCraftsSection } from '../components/marketplace/FamousCraftsSection';
import { OpportunityCard } from '../components/marketplace/OpportunityCard';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Skeleton } from '../components/ui/Skeleton';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import { useCommerce } from '../context/CommerceContext';
import {
  ARTISAN_REGIONS,
  B2B_BUYER_OPPORTUNITIES,
  FEATURED_ARTISANS,
  HOME_MARKETPLACE_LOCATIONS,
  MARKETPLACE_CRAFT_TYPES,
  MARKETPLACE_MATERIALS,
  MARKETPLACE_MOQ_FILTERS,
  MARKETPLACE_OPPORTUNITIES,
  MARKETPLACE_PRICE_RANGES,
} from '../data/dummyData';
import { CATEGORIES, getCategoryByName, resolveCategoryName } from '../data/categories';
import { ARTISANS, REGION_STATES } from '../data/artisans';
import { REGION_META, getFamousCraftsForRegion } from '../data/regionalCrafts';
import { warnIfInvalidCatalog } from '../utils/validateCatalog';
import { getProductPricing } from '../services/productService';
import {
  FadeUp,
  StaggerGroup,
  StaggerItem,
} from '../components/common/MotionPrimitives';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useLanguage } from '../hooks/useLanguage';
import { cn } from '../utils/cn';

const BUYER_ICONS = { ShoppingBag, Lamp, Gift, Building2 };

const BUYER_TONES = {
  terracotta: 'bg-[#F7E6DE] text-[#B8502C]',
  zari: 'bg-[#F4EBD9] text-[#7D5B26]',
  forest: 'bg-[#E2ECE8] text-[#1F3B34]',
  neutral: 'bg-[#F2ECE1] text-[#52493F]',
};

const CURATED_ROWS = [
  { id: 'handloom-textiles', name: 'Handloom & Textiles', titleKey: 'catalog.rows.handloom' },
  { id: 'pottery-ceramics', name: 'Pottery & Ceramics', titleKey: 'catalog.rows.pottery' },
  { id: 'wood-crafts', name: 'Wood Crafts', titleKey: 'catalog.rows.wood' },
  { id: 'jewelry-accessories', name: 'Jewelry & Accessories', titleKey: 'catalog.rows.jewelry' },
  { id: 'traditional-regional', name: 'Traditional / Regional Crafts', titleKey: 'catalog.rows.regional' },
];

const INITIAL_VISIBLE = 24;

const selectClass =
  "min-h-[38px] cursor-pointer appearance-none rounded-full border border-[#E2D8C7] bg-white pl-3.5 pr-8 text-xs font-semibold text-[#1E1A16] bg-[url('data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20width%3D%2714%27%20height%3D%2714%27%20viewBox%3D%270%200%2024%2024%27%20fill%3D%27none%27%20stroke%3D%27%2352493F%27%20stroke-width%3D%272%27%20stroke-linecap%3D%27round%27%20stroke-linejoin%3D%27round%27%3E%3Cpath%20d%3D%27m6%209%206%206%206-6%27/%3E%3C/svg%3E')] bg-[length:14px] bg-[position:right_10px_center] bg-no-repeat transition hover:border-[#D7CCB9] focus:border-[#B8502C] focus:outline-none";

export function Marketplace() {
  useDocumentTitle('Marketplace');
  const { t } = useLanguage();
  const { stockMap } = useCommerce();
  const { products: liveProducts, loading, refreshCatalog } = useCatalog();
  const MARKETPLACE_PRODUCTS = liveProducts;
  const FEATURED_PRODUCTS = useMemo(
    () => liveProducts.filter((p) => p.featured),
    [liveProducts]
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [subcategory, setSubcategory] = useState('All');
  const [priceRange, setPriceRange] = useState('all');
  const [region, setRegion] = useState('All Regions');
  const [selectedCraftId, setSelectedCraftId] = useState(null);
  const [location, setLocation] = useState('All India');
  const [craftType, setCraftType] = useState('All Crafts');
  const [material, setMaterial] = useState('All Materials');
  const [moqMax, setMoqMax] = useState('all');
  const [availability, setAvailability] = useState('all');
  const [bulkOnly, setBulkOnly] = useState(false);
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [trendingOnly, setTrendingOnly] = useState(false);
  const [sortBy, setSortBy] = useState('newest');
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);

  const { savedIds, toggleSaved, isArtisan } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [allCategoriesOpen, setAllCategoriesOpen] = useState(false);
  const [selectedBuyer, setSelectedBuyer] = useState(null);

  const opportunitiesRef = useRef(null);
  const catalogRef = useRef(null);

  // Revalidate marketplace listings silently on entry so newly published products appear immediately.
  useEffect(() => {
    refreshCatalog({ silent: true });
  }, [refreshCatalog]);

  useEffect(() => {
    if (liveProducts.length > 0) {
      warnIfInvalidCatalog(liveProducts, CATEGORIES, ARTISANS);
    }
  }, [liveProducts]);

  // Reset pagination whenever filters change
  useEffect(() => {
    setVisibleCount(INITIAL_VISIBLE);
  }, [
    searchQuery,
    category,
    subcategory,
    priceRange,
    region,
    selectedCraftId,
    location,
    craftType,
    material,
    moqMax,
    availability,
    bulkOnly,
    featuredOnly,
    trendingOnly,
    sortBy,
  ]);

  const activeRegionMeta = region === 'All Regions' ? null : REGION_META[region] || null;

  const famousCrafts = useMemo(() => getFamousCraftsForRegion(region), [region]);

  const activeCraft = useMemo(
    () => (selectedCraftId ? famousCrafts.find((c) => c.id === selectedCraftId) || null : null),
    [famousCrafts, selectedCraftId]
  );

  const craftProductCounts = useMemo(() => {
    const counts = {};
    for (const craft of famousCrafts) {
      const slugSet = new Set(craft.productSlugs || []);
      counts[craft.id] = MARKETPLACE_PRODUCTS.filter(
        (p) =>
          slugSet.has(p.slug) &&
          (region === 'All Regions' || p.region === region)
      ).length;
    }
    return counts;
  }, [famousCrafts, region, MARKETPLACE_PRODUCTS]);

  const availableLocations = useMemo(() => {
    if (region === 'All Regions') return HOME_MARKETPLACE_LOCATIONS;
    const validStates = new Set(REGION_STATES[region] || []);
    const present = HOME_MARKETPLACE_LOCATIONS.filter(
      (loc) => loc !== 'All India' && validStates.has(loc)
    );
    return ['All India', ...present];
  }, [region]);

  const handleSelectRegion = (nextRegion) => {
    setRegion(nextRegion);
    setSelectedCraftId(null);
    if (nextRegion !== 'All Regions' && location !== 'All India') {
      const allowed = new Set(REGION_STATES[nextRegion] || []);
      if (!allowed.has(location)) {
        setLocation('All India');
      }
    }
  };

  const handleSelectCraft = (craft) => {
    if (!craft) {
      setSelectedCraftId(null);
      return;
    }
    setSelectedCraftId(craft.id);
    catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const activeCategoryMeta = useMemo(
    () => (category === 'All' ? null : getCategoryByName(category)),
    [category]
  );

  const handleSelectCategory = (nextCat, nextSub = 'All') => {
    setCategory(resolveCategoryName(nextCat));
    setSubcategory(nextSub);
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const range =
      MARKETPLACE_PRICE_RANGES.find((r) => r.id === priceRange) ||
      MARKETPLACE_PRICE_RANGES[0];
    const moqFilter =
      MARKETPLACE_MOQ_FILTERS.find((m) => m.id === moqMax) ||
      MARKETPLACE_MOQ_FILTERS[0];
    const matLower = material.toLowerCase();

    const list = MARKETPLACE_PRODUCTS.filter((item) => {
      const pricing = getProductPricing(item, stockMap);
      const searchable = [
        item.name,
        item.category,
        item.subcategory,
        item.artisanName || item.artisan,
        item.craftType,
        item.materials,
        item.location,
        item.state,
        item.region,
        ...(item.tags || []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      const matchesSearch = !q || searchable.includes(q);
      const matchesCategory = category === 'All' || item.category === category;
      const matchesSub = subcategory === 'All' || item.subcategory === subcategory;
      const matchesPrice = item.price >= range.min && item.price <= range.max;
      const matchesRegion = region === 'All Regions' || item.region === region;
      const matchesCraftFilter =
        !activeCraft || (activeCraft.productSlugs || []).includes(item.slug);
      const matchesLocation =
        location === 'All India' ||
        (item.state || '').toLowerCase() === location.toLowerCase();
      const matchesCraft = craftType === 'All Crafts' || item.craftType === craftType;
      const matchesMaterial =
        material === 'All Materials' ||
        (item.materials || '').toLowerCase().includes(matLower);
      const matchesMoq = pricing.moq <= moqFilter.max;
      const matchesBulk = !bulkOnly || pricing.hasBulkPricing;
      const matchesFeatured = !featuredOnly || item.featured;
      const matchesTrending = !trendingOnly || item.trending;

      let matchesAvailability = true;
      if (availability === 'in-stock') {
        matchesAvailability = !pricing.isOutOfStock;
      } else if (availability === 'low-stock') {
        matchesAvailability = pricing.isLowStock;
      } else if (availability === 'out-of-stock') {
        matchesAvailability = pricing.isOutOfStock;
      }

      return (
        matchesSearch &&
        matchesCategory &&
        matchesSub &&
        matchesPrice &&
        matchesRegion &&
        matchesCraftFilter &&
        matchesLocation &&
        matchesCraft &&
        matchesMaterial &&
        matchesMoq &&
        matchesBulk &&
        matchesFeatured &&
        matchesTrending &&
        matchesAvailability
      );
    });

    // Deduplicate strictly by product id so no product ever appears twice
    const seen = new Set();
    const sorted = list.filter((item) => {
      if (seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    });
    const getTimestamp = (item) =>
      Number(item.createdAtMs) || (item.createdAt ? Date.parse(item.createdAt) || 0 : 0);

    if (sortBy === 'trending') {
      sorted.sort((a, b) => (b.trending ? 1 : 0) - (a.trending ? 1 : 0) || b.views - a.views);
    } else if (sortBy === 'newest') {
      sorted.sort((a, b) => {
        const diff = getTimestamp(b) - getTimestamp(a);
        if (diff !== 0) return diff;
        return String(b.dbId || b.id).localeCompare(String(a.dbId || a.id));
      });
    } else if (sortBy === 'highest-rated') {
      sorted.sort((a, b) => (b.rating || 0) - (a.rating || 0) || b.views - a.views);
    } else if (sortBy === 'most-viewed') {
      sorted.sort((a, b) => b.views - a.views);
    } else if (sortBy === 'price-low') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
      sorted.sort((a, b) => b.price - a.price);
    } else {
      sorted.sort((a, b) => {
        const scoreA = (a.featured ? 400 : 0) + a.rating * a.views;
        const scoreB = (b.featured ? 400 : 0) + b.rating * b.views;
        return scoreB - scoreA;
      });
    }
    return sorted;
  }, [
    MARKETPLACE_PRODUCTS,
    searchQuery,
    category,
    subcategory,
    priceRange,
    region,
    activeCraft,
    location,
    craftType,
    material,
    moqMax,
    availability,
    bulkOnly,
    featuredOnly,
    trendingOnly,
    sortBy,
    stockMap,
  ]);

  const activeFilterCount =
    (priceRange !== 'all' ? 1 : 0) +
    (region !== 'All Regions' ? 1 : 0) +
    (selectedCraftId ? 1 : 0) +
    (location !== 'All India' ? 1 : 0) +
    (craftType !== 'All Crafts' ? 1 : 0) +
    (material !== 'All Materials' ? 1 : 0) +
    (moqMax !== 'all' ? 1 : 0) +
    (availability !== 'all' ? 1 : 0) +
    (bulkOnly ? 1 : 0) +
    (featuredOnly ? 1 : 0) +
    (trendingOnly ? 1 : 0);

  const isBrowsingUnfiltered =
    !searchQuery.trim() &&
    category === 'All' &&
    subcategory === 'All' &&
    activeFilterCount === 0;

  const isRegionScopedOverview =
    region !== 'All Regions' &&
    !searchQuery.trim() &&
    category === 'All' &&
    subcategory === 'All' &&
    !selectedCraftId &&
    location === 'All India' &&
    priceRange === 'all' &&
    craftType === 'All Crafts' &&
    material === 'All Materials' &&
    moqMax === 'all' &&
    availability === 'all' &&
    !bulkOnly &&
    !featuredOnly &&
    !trendingOnly;

  const regionAllProducts = useMemo(
    () =>
      region === 'All Regions'
        ? MARKETPLACE_PRODUCTS
        : MARKETPLACE_PRODUCTS.filter((p) => p.region === region),
    [region, MARKETPLACE_PRODUCTS]
  );

  const displayFeaturedProducts = useMemo(
    () => regionAllProducts.filter((p) => p.featured).slice(0, 8),
    [regionAllProducts]
  );

  const displayTrendingProducts = useMemo(
    () => regionAllProducts.filter((p) => p.trending).slice(0, 4),
    [regionAllProducts]
  );

  const catalogPool = useMemo(() => {
    if (!isBrowsingUnfiltered) return filteredProducts;
    const featuredIds = new Set(FEATURED_PRODUCTS.slice(0, 8).map((p) => p.id));
    return filteredProducts.filter((p) => !featuredIds.has(p.id));
  }, [filteredProducts, isBrowsingUnfiltered, FEATURED_PRODUCTS]);

  const visibleProducts = catalogPool.slice(0, visibleCount);
  const hasMore = catalogPool.length > visibleCount;

  const regionSummaryText = activeRegionMeta
    ? `${regionAllProducts.length} artisan products from ${activeRegionMeta.statesLabel}`
    : '';

  const handleClearAll = () => {
    setSearchQuery('');
    setCategory('All');
    setSubcategory('All');
    setPriceRange('all');
    setRegion('All Regions');
    setSelectedCraftId(null);
    setLocation('All India');
    setCraftType('All Crafts');
    setMaterial('All Materials');
    setMoqMax('all');
    setAvailability('all');
    setBulkOnly(false);
    setFeaturedOnly(false);
    setTrendingOnly(false);
    setSortBy('newest');
  };

  const handleToggleFavorite = (id) => {
    toggleSaved(id);
  };

  const handleExploreCategoryAndScroll = (catName, subName = 'All') => {
    handleSelectCategory(catName, subName);
    catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <SmartShell
      title={t('marketplace.title')}
      subtitle={t('marketplace.subtitle')}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    >
      <div className="space-y-8 lg:space-y-12">
        {/* 1. Header + Search + Hero Banner */}
        <MarketplaceHeader
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          activeRegion={region}
          regionTitle={activeRegionMeta?.title}
          regionSummary={regionSummaryText}
          onExploreOpportunities={() =>
            opportunitiesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
          }
        />

        {/* 2. Honest Dynamic Marketplace Stats */}
        <FadeUp delay={0.05}>
          <MarketplaceStats />
        </FadeUp>

        {/* Data-Driven Famous Crafts Strip (updates immediately with selected Region!) */}
        {!loading && (
          <FamousCraftsSection
            region={region}
            crafts={famousCrafts}
            selectedCraftId={selectedCraftId}
            productCounts={craftProductCounts}
            onSelectCraft={handleSelectCraft}
            onClearCraft={() => setSelectedCraftId(null)}
          />
        )}

        {/* Sticky subtle mobile search bar */}
        <div className="sticky top-[68px] z-20 -mx-1 bg-[#FAF7F2]/95 px-1 py-2 backdrop-blur-sm md:hidden">
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#7A6F62]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('catalog.searchPlaceholder', {}, 'Search crafts, artisans, materials or regions…')}
              className="min-h-[42px] w-full rounded-full border border-[#E2D8C7] bg-white pl-10 pr-24 text-xs text-[#1E1A16] placeholder:text-[#9C9182] shadow-sm focus:border-[#B8502C] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="absolute right-1.5 inline-flex h-[32px] items-center gap-1 rounded-full bg-[#1E1A16] px-3 text-[11px] font-semibold text-white cursor-pointer"
            >
              <SlidersHorizontal className="h-3 w-3" />
              <span>{t('marketplace.filters')}</span>
              {activeFilterCount > 0 && <span>({activeFilterCount})</span>}
            </button>
          </div>
        </div>

        {/* 3. Featured Products Showcase (region-aware!) */}
        {(isBrowsingUnfiltered || isRegionScopedOverview) && !loading && displayFeaturedProducts.length > 0 && (
          <section aria-labelledby="featured-products-heading" className="space-y-5">
            <FadeUp className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B8502C]">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  {region === 'All Regions'
                    ? t('catalog.featuredEyebrow', {}, 'Curated Highlights')
                    : `${region} Highlights`}
                </p>
                <h2
                  id="featured-products-heading"
                  className="mt-1 font-display text-2xl font-medium tracking-[-0.02em] text-[#1E1A16] sm:text-[28px]"
                >
                  {region === 'All Regions'
                    ? t('catalog.featuredTitle', {}, 'Featured Handcrafted Picks')
                    : `Featured Crafts from ${region}`}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setFeaturedOnly(true);
                  catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#963E1F] hover:underline cursor-pointer"
              >
                <span>
                  {region === 'All Regions'
                    ? t('catalog.viewAllFeatured', {}, 'View all featured')
                    : `View all featured in ${region}`}
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </FadeUp>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {displayFeaturedProducts.map((product, idx) => (
                <ProductCard
                  key={`feat-${product.id}`}
                  product={product}
                  isFavorite={savedIds.includes(product.slug) || savedIds.includes(product.id)}
                  onToggleFavorite={handleToggleFavorite}
                  eager={idx < 8}
                />
              ))}
            </div>
          </section>
        )}

        {/* Regional Trending Showcase when a specific Region is selected */}
        {isRegionScopedOverview && !loading && displayTrendingProducts.length > 0 && (
          <section aria-labelledby="regional-trending-heading" className="space-y-5">
            <FadeUp className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#7D5B26]">
                  {region} Demand
                </p>
                <h2
                  id="regional-trending-heading"
                  className="mt-1 font-display text-2xl font-medium tracking-[-0.02em] text-[#1E1A16] sm:text-[26px]"
                >
                  Trending Products from {region}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setTrendingOnly(true);
                  catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#7D5B26] hover:underline cursor-pointer"
              >
                <span>View all trending in {region}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </FadeUp>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {displayTrendingProducts.map((product) => (
                <ProductCard
                  key={`trend-${product.id}`}
                  product={product}
                  isFavorite={savedIds.includes(product.slug) || savedIds.includes(product.id)}
                  onToggleFavorite={handleToggleFavorite}
                />
              ))}
            </div>
          </section>
        )}

        {/* 4. Complete Catalog Section: Categories + Subcategories + Multi-Filters + Grid */}
        <section ref={catalogRef} className="scroll-mt-24 space-y-5">
          <div className="space-y-3">
            <CategoryFilter
              selected={category}
              onSelect={(cat) => handleSelectCategory(cat, 'All')}
              onOpenAllCategories={() => setAllCategoriesOpen(true)}
            />

            {/* Dynamic Subcategory Pills */}
            {activeCategoryMeta && (
              <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#EFE8DC] bg-white/75 px-4 py-2.5">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7A6F62]">
                  {t('catalog.subcategories', {}, 'Subcategories')}:
                </span>
                <button
                  type="button"
                  onClick={() => setSubcategory('All')}
                  className={cn(
                    'rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer',
                    subcategory === 'All'
                      ? 'bg-[#B8502C] text-white'
                      : 'bg-[#FAF7F2] text-[#52493F] hover:bg-[#F2ECE1]'
                  )}
                >
                  {t('catalog.categories.all', {}, 'All')}
                </button>
                {activeCategoryMeta.subcategories.map((sub) => {
                  const subCount = regionAllProducts.filter(
                    (p) => p.categoryId === activeCategoryMeta.id && p.subcategory === sub
                  ).length;
                  return (
                    <button
                      key={sub}
                      type="button"
                      onClick={() => setSubcategory(sub)}
                      className={cn(
                        'rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer',
                        subcategory === sub
                          ? 'bg-[#B8502C] font-semibold text-white'
                          : 'bg-[#FAF7F2] text-[#52493F] hover:bg-[#F2ECE1] hover:text-[#1E1A16]'
                      )}
                    >
                      {sub}{' '}
                      <span className={subcategory === sub ? 'text-white/80' : 'text-[#8C8072]'}>
                        ({subCount})
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Filter Toolbar */}
          <div className="space-y-3 rounded-[22px] border border-[#E8E0D4] bg-white/90 px-4 py-3.5 shadow-[0_2px_10px_-4px_rgba(30,26,22,0.06)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#52493F]">
                {region !== 'All Regions' && (
                  <span className="rounded-full bg-[#1F3B34] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                    {region} —
                  </span>
                )}
                <span className="font-semibold text-[#1E1A16]">
                  {filteredProducts.length}
                </span>{' '}
                {filteredProducts.length === 1 ? t('common.product') : t('common.products')}
                {activeCraft && (
                  <button
                    type="button"
                    onClick={() => setSelectedCraftId(null)}
                    className="rounded-full bg-[#FCF4F0] px-2.5 py-0.5 text-[11px] font-semibold text-[#963E1F] hover:bg-[#F7E6DE] cursor-pointer"
                  >
                    Craft: {activeCraft.name} ×
                  </button>
                )}
                {trendingOnly && region !== 'All Regions' && (
                  <span className="rounded-full bg-[#F4EBD9] px-2.5 py-0.5 text-[11px] font-semibold text-[#7D5B26]">
                    Trending in {region}
                  </span>
                )}
                {featuredOnly && region !== 'All Regions' && (
                  <span className="rounded-full bg-[#FCF4F0] px-2.5 py-0.5 text-[11px] font-semibold text-[#963E1F]">
                    Featured in {region}
                  </span>
                )}
                {category !== 'All' && (
                  <span className="rounded-full bg-[#FAF3E8] px-2.5 py-0.5 text-[11px] font-semibold text-[#7D5B26]">
                    {category}
                    {subcategory !== 'All' ? ` · ${subcategory}` : ''}
                  </span>
                )}
                {savedIds.length > 0 && (
                  <span className="hidden rounded-full bg-[#F7E6DE] px-2.5 py-0.5 text-[11px] font-semibold text-[#963E1F] sm:inline-flex">
                    {t('marketplace.savedCount', { count: savedIds.length })}
                  </span>
                )}
                {(activeFilterCount > 0 || category !== 'All' || searchQuery) && (
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="ml-1 text-xs font-semibold text-[#B8502C] hover:underline cursor-pointer"
                  >
                    {t('common.clearAll')}
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <SortDropdown value={sortBy} onChange={setSortBy} />
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[#E2D8C7] bg-white px-4 text-xs font-semibold text-[#1E1A16] shadow-sm transition hover:border-[#B8502C] lg:hidden cursor-pointer"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 text-[#B8502C]" aria-hidden="true" />
                  <span>{t('marketplace.filters')}</span>
                  {activeFilterCount > 0 && (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#B8502C] text-[10px] font-bold text-white">
                      {activeFilterCount}
                    </span>
                  )}
                </button>
              </div>
            </div>

            {/* Desktop Extended Filters */}
            <div className="hidden flex-wrap items-center gap-2 border-t border-[#F2ECE1] pt-3 lg:flex">
              <select
                aria-label="Filter by price range"
                value={priceRange}
                onChange={(e) => setPriceRange(e.target.value)}
                className={selectClass}
              >
                {MARKETPLACE_PRICE_RANGES.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by region"
                value={region}
                onChange={(e) => handleSelectRegion(e.target.value)}
                className={selectClass}
              >
                {ARTISAN_REGIONS.map((reg) => (
                  <option key={reg} value={reg}>
                    {reg}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by state"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className={selectClass}
              >
                {availableLocations.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc === 'All India' && region !== 'All Regions'
                      ? `All ${region} States`
                      : loc}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by craft type"
                value={craftType}
                onChange={(e) => setCraftType(e.target.value)}
                className={selectClass}
              >
                {MARKETPLACE_CRAFT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by material"
                value={material}
                onChange={(e) => setMaterial(e.target.value)}
                className={selectClass}
              >
                {MARKETPLACE_MATERIALS.map((mat) => (
                  <option key={mat} value={mat}>
                    {mat}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by MOQ"
                value={moqMax}
                onChange={(e) => setMoqMax(e.target.value)}
                className={selectClass}
              >
                {MARKETPLACE_MOQ_FILTERS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by availability"
                value={availability}
                onChange={(e) => setAvailability(e.target.value)}
                className={selectClass}
              >
                <option value="all">{t('catalog.availability.all', {}, 'All Stock')}</option>
                <option value="in-stock">{t('catalog.availability.inStock', {}, 'In Stock')}</option>
                <option value="low-stock">{t('catalog.availability.lowStock', {}, 'Low Stock')}</option>
                <option value="out-of-stock">{t('catalog.availability.outOfStock', {}, 'Out of Stock')}</option>
              </select>

              <button
                type="button"
                onClick={() => setBulkOnly((prev) => !prev)}
                className={cn(
                  'inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition cursor-pointer',
                  bulkOnly
                    ? 'border-[#1F3B34] bg-[#E2ECE8] text-[#1F3B34]'
                    : 'border-[#E2D8C7] bg-white text-[#52493F] hover:border-[#1F3B34]'
                )}
              >
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                {t('catalog.bulkPricingOnly', {}, 'Bulk Pricing')}
              </button>

              <button
                type="button"
                onClick={() => setFeaturedOnly((prev) => !prev)}
                className={cn(
                  'inline-flex min-h-[38px] items-center rounded-full border px-3.5 text-xs font-semibold transition cursor-pointer',
                  featuredOnly
                    ? 'border-[#B8502C] bg-[#FCF4F0] text-[#963E1F]'
                    : 'border-[#E2D8C7] bg-white text-[#52493F] hover:border-[#B8502C]'
                )}
              >
                {t('catalog.featuredOnly', {}, 'Featured')}
              </button>

              <button
                type="button"
                onClick={() => setTrendingOnly((prev) => !prev)}
                className={cn(
                  'inline-flex min-h-[38px] items-center rounded-full border px-3.5 text-xs font-semibold transition cursor-pointer',
                  trendingOnly
                    ? 'border-[#7D5B26] bg-[#F4EBD9] text-[#7D5B26]'
                    : 'border-[#E2D8C7] bg-white text-[#52493F] hover:border-[#7D5B26]'
                )}
              >
                {t('catalog.trendingOnly', {}, 'Trending')}
              </button>
            </div>
          </div>

          <ProductGrid
            products={visibleProducts}
            loading={loading}
            favorites={savedIds}
            onToggleFavorite={handleToggleFavorite}
            onClearFilters={handleClearAll}
            emptyTitle={
              region !== 'All Regions'
                ? 'No crafts found in this region for the selected filters.'
                : undefined
            }
            emptyDescription={
              region !== 'All Regions'
                ? `Try clearing your category, search, or state filters to see all crafts from ${region}.`
                : undefined
            }
          />

          {/* Show More Pagination */}
          {!loading && hasMore && (
            <div className="flex flex-col items-center gap-2 pt-2">
              <p className="text-xs text-[#7A6F62]">
                {t(
                  'catalog.showingCount',
                  { shown: visibleProducts.length, total: filteredProducts.length },
                  `Showing ${visibleProducts.length} of ${filteredProducts.length} products`
                )}
              </p>
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={() => setVisibleCount((prev) => prev + INITIAL_VISIBLE)}
              >
                {t('catalog.showMore', {}, 'Show More Products')}
              </Button>
            </div>
          )}
        </section>

        {/* 5. Curated Category Carousels (strictly region-scoped!) */}
        {(isBrowsingUnfiltered || isRegionScopedOverview) && !loading && (
          <div className="space-y-10">
            {CURATED_ROWS.map((row) => {
              const rowProducts = regionAllProducts
                .filter((p) => p.categoryId === row.id)
                .slice(0, 4);
              if (!rowProducts.length) return null;
              return (
                <section key={row.id} className="space-y-4">
                  <div className="flex items-end justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#7D5B26]">
                        {region === 'All Regions'
                          ? t('catalog.curatedCategory', {}, 'Explore Category')
                          : `${region} · Category`}
                      </p>
                      <h2 className="mt-0.5 font-display text-2xl font-medium tracking-[-0.02em] text-[#1E1A16]">
                        {t(row.titleKey, {}, row.name)}
                        {region !== 'All Regions' ? ` from ${region}` : ''}
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleExploreCategoryAndScroll(row.name)}
                      className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#1E1A16] transition hover:text-[#B8502C] cursor-pointer"
                    >
                      <span>{t('catalog.viewAll', {}, 'View All')}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {rowProducts.map((product) => (
                      <ProductCard
                        key={`row-${row.id}-${product.id}`}
                        product={product}
                        isFavorite={savedIds.includes(product.slug) || savedIds.includes(product.id)}
                        onToggleFavorite={handleToggleFavorite}
                      />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}

        {/* 6. Market Opportunities */}
        <section
          ref={opportunitiesRef}
          aria-labelledby="market-opportunities-heading"
          className="scroll-mt-24 space-y-5"
        >
          <FadeUp className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1F3B34]">
                <Sparkles className="h-3.5 w-3.5 text-[#B8502C]" aria-hidden="true" />
                {t('marketplace.seasonalDemand')}
              </p>
              <h2
                id="market-opportunities-heading"
                className="mt-1 font-display text-2xl font-medium tracking-[-0.02em] text-[#1E1A16] sm:text-[28px]"
              >
                {t('marketplace.marketOpportunities')}
              </h2>
            </div>
            <span className="text-xs text-[#7A6F62]">{t('marketplace.demoBuyerTrends')}</span>
          </FadeUp>

          {loading ? (
            <div className="grid gap-5 md:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-56 rounded-[24px]" />
              ))}
            </div>
          ) : (
            <StaggerGroup stagger={0.07} className="grid gap-5 md:grid-cols-3">
              {MARKETPLACE_OPPORTUNITIES.map((opp) => (
                <StaggerItem key={opp.id} className="h-full">
                  <OpportunityCard
                    opportunity={opp}
                    onExplore={(cat) => handleExploreCategoryAndScroll(cat)}
                  />
                </StaggerItem>
              ))}
            </StaggerGroup>
          )}
        </section>

        {/* 7. Connect with Buyers (B2B Section) */}
        <section aria-labelledby="b2b-buyers-heading" className="space-y-5">
          <FadeUp>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#7D5B26]">
              {t('marketplace.b2bNetwork')}
            </p>
            <h2
              id="b2b-buyers-heading"
              className="mt-1 font-display text-2xl font-medium tracking-[-0.02em] text-[#1E1A16] sm:text-[28px]"
            >
              {t('marketplace.connectWithBuyers')}
            </h2>
            <p className="mt-1 text-sm text-[#52493F]">
              {t('marketplace.connectWithBuyersSub')}
            </p>
          </FadeUp>

          <StaggerGroup stagger={0.07} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {B2B_BUYER_OPPORTUNITIES.map((buyer) => {
              const Icon = BUYER_ICONS[buyer.icon] || Building2;
              return (
                <StaggerItem key={buyer.id} className="h-full">
                  <article className="flex h-full flex-col rounded-[22px] border border-[#E8E0D4] bg-white p-5 shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-[#D7CCB9] hover:shadow-[0_20px_42px_-20px_rgba(30,26,22,0.16)]">
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={cn(
                          'flex h-11 w-11 items-center justify-center rounded-2xl',
                          BUYER_TONES[buyer.tone] || BUYER_TONES.neutral
                        )}
                      >
                        <Icon className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
                      </span>
                      <span className="rounded-full bg-[#F2ECE1] px-2.5 py-1 text-[10px] font-semibold text-[#52493F]">
                        {buyer.status}
                      </span>
                    </div>

                    <h3 className="mt-4 font-display text-xl font-medium text-[#1E1A16]">
                      {buyer.category}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#52493F]">
                      {buyer.interestedIn}
                    </p>
                    <p className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-medium text-[#7A6F62]">
                      <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                      {buyer.location}
                    </p>

                    <div className="mt-auto pt-4">
                      <button
                        type="button"
                        onClick={() => setSelectedBuyer(buyer)}
                        className="inline-flex min-h-[38px] w-full items-center justify-between rounded-full border border-[#E2D8C7] bg-[#FAF7F2] px-4 text-xs font-semibold text-[#1E1A16] transition hover:border-[#1E1A16] hover:bg-[#1E1A16] hover:text-white cursor-pointer"
                      >
                        <span>{t('marketplace.viewBuyerOpportunity')}</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        </section>

        {/* 8. Featured Artisans */}
        <section aria-labelledby="featured-artisans-heading" className="space-y-5">
          <FadeUp>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B8502C]">
              {t('marketplace.meetTheMakers')}
            </p>
            <h2
              id="featured-artisans-heading"
              className="mt-1 font-display text-2xl font-medium tracking-[-0.02em] text-[#1E1A16] sm:text-[28px]"
            >
              {t('marketplace.featuredArtisans')}
            </h2>
          </FadeUp>

          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-60 rounded-[22px]" />
              ))}
            </div>
          ) : (
            <StaggerGroup stagger={0.07} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {FEATURED_ARTISANS.map((artisan) => (
                <StaggerItem key={artisan.id} className="h-full">
                  <article className="group flex h-full flex-col overflow-hidden rounded-[22px] border border-[#E8E0D4] bg-white shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-[#D7CCB9] hover:shadow-[0_20px_42px_-20px_rgba(30,26,22,0.16)]">
                    <div className="relative h-24 overflow-hidden bg-[#F2ECE1]">
                      {artisan.cover ? (
                        <img
                          src={artisan.cover}
                          alt={`${artisan.craft} showcase`}
                          loading="lazy"
                          className="h-full w-full object-cover opacity-90 transition-transform duration-700 group-hover:scale-105"
                        />
                      ) : (
                        <div className="h-full w-full bg-gradient-to-br from-[#F4EDE2] via-[#EFE5D6] to-[#E6D7C2]" />
                      )}
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-[#1E1A16]/25 to-transparent"
                      />
                    </div>

                    <div className="flex flex-1 flex-col px-5 pb-5">
                      <span
                        className={cn(
                          'relative -mt-7 flex h-14 w-14 items-center justify-center rounded-2xl border-[3px] border-white font-display text-lg font-medium shadow-md',
                          artisan.accent
                        )}
                      >
                        {artisan.initials}
                      </span>

                      <h3 className="mt-3 flex items-center gap-1.5 font-display text-xl font-medium text-[#1E1A16]">
                        <span>{artisan.name}</span>
                        {artisan.verified && (
                          <BadgeCheck
                            className="h-4 w-4 shrink-0 text-[#1F3B34]"
                            title="Demo verified artisan profile"
                            aria-label="Demo verified artisan profile"
                          />
                        )}
                      </h3>
                      <p className="mt-0.5 text-xs font-medium text-[#B8502C]">
                        {artisan.craft}
                      </p>
                      <p className="mt-2 inline-flex items-center gap-1 text-xs text-[#7A6F62]">
                        <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                        {artisan.location}
                      </p>

                      <div className="mt-auto pt-4">
                        <div className="flex items-center justify-between border-t border-[#F2ECE1] pt-3.5">
                          <span className="text-xs font-medium text-[#52493F]">
                            {t('marketplace.productsCount', { count: artisan.productsCount })}
                          </span>
                          <Link
                            to={`/artisan/${artisan.slug}`}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E1A16] transition hover:text-[#B8502C]"
                          >
                            {t('marketplace.viewProfile')}
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </article>
                </StaggerItem>
              ))}
            </StaggerGroup>
          )}
        </section>

        <p className="border-t border-[#E8E0D4] pt-5 text-center text-xs text-[#7A6F62]">
          {t('marketplace.demoFooterNote')} · {t('catalog.demoMediaNote', {}, 'Demo catalog uses local workshop photography until individual product studio photos are connected.')}
        </p>
      </div>

      {/* All Categories Modal */}
      <AllCategoriesModal
        open={allCategoriesOpen}
        onClose={() => setAllCategoriesOpen(false)}
        selectedCategory={category}
        selectedSubcategory={subcategory}
        onSelectCategory={handleExploreCategoryAndScroll}
      />

      {/* Mobile / Tablet Filter Drawer */}
      <FilterDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        priceRange={priceRange}
        onPriceRangeChange={setPriceRange}
        region={region}
        onRegionChange={handleSelectRegion}
        location={location}
        onLocationChange={setLocation}
        locationOptions={availableLocations}
        craftType={craftType}
        onCraftTypeChange={setCraftType}
        material={material}
        onMaterialChange={setMaterial}
        moqMax={moqMax}
        onMoqMaxChange={setMoqMax}
        availability={availability}
        onAvailabilityChange={setAvailability}
        bulkOnly={bulkOnly}
        onBulkOnlyChange={setBulkOnly}
        featuredOnly={featuredOnly}
        onFeaturedOnlyChange={setFeaturedOnly}
        trendingOnly={trendingOnly}
        onTrendingOnlyChange={setTrendingOnly}
        sortBy={sortBy}
        onSortChange={setSortBy}
        onClearAll={handleClearAll}
        resultCount={filteredProducts.length}
      />

      {/* B2B Buyer Opportunity Modal */}
      <Modal
        open={Boolean(selectedBuyer)}
        onClose={() => setSelectedBuyer(null)}
        title={selectedBuyer?.category || t('marketplace.buyerOppModalTitle')}
        description={t('marketplace.buyerOppModalDesc')}
      >
        {selectedBuyer && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-[#E8E0D4] bg-white p-4 text-sm text-[#52493F]">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7A6F62]">
                {t('marketplace.interestedCategories')}
              </p>
              <p className="mt-1 font-medium text-[#1E1A16]">
                {selectedBuyer.interestedIn}
              </p>
              <p className="mt-3 text-xs text-[#7A6F62]">
                {t('marketplace.targetHubs')}:{' '}
                <span className="font-semibold text-[#1E1A16]">{selectedBuyer.location}</span>
              </p>
            </div>
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <Button
                to={isArtisan ? '/add-product' : '/signup/artisan'}
                variant="primary"
                size="md"
                className="w-full"
                onClick={() => setSelectedBuyer(null)}
              >
                {isArtisan ? t('marketplace.prepareListing') : t('marketplace.joinAsArtisan')}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="md"
                className="w-full"
                onClick={() => setSelectedBuyer(null)}
              >
                {t('common.close')}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </SmartShell>
  );
}
