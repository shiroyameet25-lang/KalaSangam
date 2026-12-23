import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronRight,
  Heart,
  Phone,
  ShoppingBag,
} from 'lucide-react';
import { SmartShell } from '../components/layout/SmartShell';
import { ProductGallery } from '../components/product-details/ProductGallery';
import { ProductInfo } from '../components/product-details/ProductInfo';
import { ProductPurchasePanel } from '../components/product-details/ProductPurchasePanel';
import { ProductSpecifications } from '../components/product-details/ProductSpecifications';
import { ProductStory } from '../components/product-details/ProductStory';
import { ArtisanCard } from '../components/product-details/ArtisanCard';
import { BuyerInterest } from '../components/product-details/BuyerInterest';
import { MarketplaceAvailability } from '../components/product-details/MarketplaceAvailability';
import { RelatedProducts } from '../components/product-details/RelatedProducts';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { EmptyState } from '../components/common/EmptyState';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import { useCommerce } from '../context/CommerceContext';
import { useLanguage } from '../hooks/useLanguage';
import { FEATURED_ARTISANS, MEDIA } from '../data/dummyData';
import { loadDraftListing } from '../data/voiceCatalogData';
import { FadeUp } from '../components/common/MotionPrimitives';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { formatINR } from '../utils/formatters';
import { cn } from '../utils/cn';

export function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { isAuthenticated, isArtisan, user, savedIds, toggleSaved, recordRecentlyViewed } = useAuth();
  const { startBuyNow } = useCommerce();
  const { products: liveProducts, artisans: liveArtisans, getProductByKey } = useCatalog();
  const getProductDetailById = useCallback((key) => {
    const p = getProductByKey(key);
    if (!p) return null;
    const art =
      liveArtisans.find((a) => a.slug === p.artisanSlug) ||
      FEATURED_ARTISANS.find((a) => a.slug === p.artisanSlug) ||
      FEATURED_ARTISANS[0];
    return {
      ...p,
      categoryLabel: `${p.category} · ${p.subcategory || p.craftType}`,
      shortDescription: p.description,
      story: p.craftStory || p.description,
      gallery: p.images?.length ? p.images : p.image ? [p.image] : [],
      availability:
        p.stock <= 0 ? 'Out of Stock' : p.stock <= Math.max(5, p.moq) ? 'Low Stock' : 'In Stock',
      marketInterest: { level: p.trending ? 'High' : 'Steady', views: p.views || 0, saved: 0, buyers: 0 },
      availableFor: p.sellingChannels || ['b2b', 'online', 'direct'],
      highlights: [p.material, p.craftType, p.dimensions, p.region].filter(Boolean),
      artisanProfile: art,
      experienceYears: `${art?.yearsOfExperience || 10} years`,
    };
  }, [getProductByKey, liveArtisans]);
  const MARKETPLACE_PRODUCTS = liveProducts;
  const product = useMemo(() => {
    if (id === 'artisan-draft') {
      const draft = loadDraftListing();
      if (!draft) return getProductDetailById('handwoven-cotton-dupatta');
      const artisanSlug = user?.artisanSlug || 'meera-devi';
      const baseArtisan =
        FEATURED_ARTISANS.find((a) => a.slug === artisanSlug) || FEATURED_ARTISANS[0];
      return {
        id: 'artisan-draft',
        name: draft.title,
        category: draft.category || 'Textiles',
        categoryLabel: `${draft.category || 'Handcrafted'} · Draft Preview`,
        craftType: draft.technique || 'Handcrafted',
        material: draft.materials || 'Natural artisan material',
        craftTechnique: draft.technique || 'Traditional Craft',
        shortDescription: draft.description,
        story: draft.description,
        originalVoiceText: draft.originalText,
        originalLanguageLabel: draft.languageLabel,
        price: 1850,
        suggestedMin: 1599,
        suggestedMax: 2150,
        dimensions: 'Standard Artisan Size',
        weight: '420g',
        location: user?.location || baseArtisan.location,
        availability: 'Draft Preview · Voice Generated',
        highlights: draft.highlights || ['Handcrafted by skilled artisans'],
        gallery: draft.image ? [draft.image] : [],
        marketInterest: { level: 'Preview', views: 0, saved: 0, buyers: 0 },
        availableFor: ['b2b', 'online', 'direct'],
        experienceYears: '12 years (demo)',
        artisan: user?.name || baseArtisan.name,
        artisanSlug,
        artisanProfile: {
          ...baseArtisan,
          name: user?.name || baseArtisan.name,
          initials: user?.initials || baseArtisan.initials,
          location: user?.location || baseArtisan.location,
        },
      };
    }
    return getProductDetailById(id);
  }, [getProductDetailById, id, user?.artisanSlug, user?.initials, user?.location, user?.name]);
  useDocumentTitle(product ? product.name : 'Product Not Found');

  const [saveFeedback, setSaveFeedback] = useState('');
  const [contactOpen, setContactOpen] = useState(false);
  const [purchaseState, setPurchaseState] = useState({
    quantity: 1,
    unitPrice: product?.price || 0,
    isOutOfStock: false,
  });

  const isSaved = product
    ? savedIds.includes(product.id) || (product.slug ? savedIds.includes(product.slug) : false)
    : false;
  const isOwnProduct = Boolean(
    isArtisan && product && product.artisanSlug === (user?.artisanSlug || 'meera-devi')
  );

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setSaveFeedback('');
    setContactOpen(false);
    setPurchaseState({
      quantity: product?.moq || 1,
      unitPrice: product?.price || 0,
      isOutOfStock: (product?.stock ?? product?.availableQuantity ?? 1) <= 0,
    });
    if (product?.id && product.id !== 'artisan-draft') {
      recordRecentlyViewed(product.id);
    }
  }, [id, product?.id, product?.moq, product?.price, product?.stock, product?.availableQuantity, recordRecentlyViewed]);

  const relatedProducts = useMemo(() => {
    const sameCat = MARKETPLACE_PRODUCTS.filter(
      (item) => item.slug !== product?.slug && item.id !== product?.id && item.categoryId === product?.categoryId
    );
    const others = MARKETPLACE_PRODUCTS.filter(
      (item) => item.slug !== product?.slug && item.id !== product?.id && item.categoryId !== product?.categoryId
    );
    return [...sameCat, ...others].slice(0, 4);
  }, [product?.categoryId, product?.id, product?.slug]);

  if (!product) {
    return (
      <SmartShell
        title="Product Not Found"
        subtitle="We couldn’t find that handmade listing."
      >
        <div className="py-10">
          <EmptyState
            title="Product not found"
            description="This listing may have been moved or does not exist in the demo catalogue."
            actionLabel="Back to Marketplace"
            actionTo="/marketplace"
          />
        </div>
      </SmartShell>
    );
  }

  const handleToggleSave = (targetId) => {
    const alreadySaved = savedIds.includes(targetId);
    toggleSaved(targetId);
    if (targetId === product.id || targetId === product.slug) {
      const msg = alreadySaved ? 'Removed from saved list' : 'Product saved';
      setSaveFeedback(msg);
      setTimeout(() => {
        setSaveFeedback((prev) => (prev === msg ? '' : prev));
      }, 2800);
    }
  };

  const handleBuy = () => {
    if (purchaseState.isOutOfStock) return;
    const draft = startBuyNow(product, purchaseState.quantity);
    if (!draft) return;
    navigate(isAuthenticated ? '/buyer/checkout' : '/login/buyer');
  };

  return (
    <SmartShell
      title={product.name}
      subtitle={`${product.categoryLabel} · Crafted by ${product.artisan}`}
    >
      <div className="space-y-8 pb-20 md:pb-6 lg:space-y-10">
        {/* Clean Minimal Breadcrumb + Back */}
        <FadeUp className="flex flex-wrap items-center justify-between gap-3">
          <nav
            aria-label="Breadcrumb"
            className="flex min-w-0 flex-wrap items-center gap-1.5 text-xs font-medium text-[#7A6F62] sm:text-[13px]"
          >
            <Link to="/marketplace" className="transition hover:text-[#1E1A16]">
              Marketplace
            </Link>
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#A79B8A]" aria-hidden="true" />
            <Link to="/marketplace" className="transition hover:text-[#1E1A16]">
              {product.category}
            </Link>
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#A79B8A]" aria-hidden="true" />
            <span className="truncate font-semibold text-[#1E1A16]">
              {product.name}
            </span>
          </nav>

          <Button to="/marketplace" variant="ghost" size="sm" leftIcon={ArrowLeft}>
            Back to Marketplace
          </Button>
        </FadeUp>

        {/* Main Two-Column Showcase */}
        <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
          <FadeUp className="min-w-0 lg:col-span-6 lg:sticky lg:top-[96px]">
            <ProductGallery
              key={product.id}
              productId={product.id}
              images={product.gallery}
              productName={product.name}
              productMeta={product.placeholderMeta}
            />
          </FadeUp>

          <FadeUp delay={0.06} className="min-w-0 space-y-6 lg:col-span-6">
            <ProductInfo
              product={product}
              isOwnProduct={isOwnProduct}
              saved={isSaved}
              saveFeedback={saveFeedback}
              onToggleSave={() => handleToggleSave(product.slug || product.id)}
              onContact={() => setContactOpen(true)}
              onBuy={handleBuy}
            />
            <ProductPurchasePanel
              key={product.id}
              product={product}
              isOwnProduct={isOwnProduct}
              onStateChange={setPurchaseState}
            />
          </FadeUp>
        </div>

        {/* Specifications + Story Behind the Craft */}
        {product.originalVoiceText && isArtisan && (
          <FadeUp>
            <div className="rounded-[22px] border border-[#E7D0C2] bg-[#FCF6F2] p-5 sm:p-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#963E1F]">
                Original Artisan Input · {product.originalLanguageLabel || 'Regional Language'} (Private to Artisan)
              </p>
              <p className="mt-2 text-[15px] leading-relaxed text-[#1E1A16]">
                “{product.originalVoiceText}”
              </p>
              <p className="mt-2 text-xs text-[#7A6F62]">
                Buyers see the polished Professional English content above; your original voice text remains safely editable here.
              </p>
            </div>
          </FadeUp>
        )}

        <div className="grid gap-6 lg:grid-cols-12 lg:gap-7">
          <FadeUp className="lg:col-span-5">
            <ProductSpecifications product={product} />
          </FadeUp>
          <FadeUp delay={0.06} className="lg:col-span-7">
            <ProductStory
              story={product.story}
              craftTechnique={product.craftTechnique}
            />
          </FadeUp>
        </div>

        {/* Artisan Card + Buyer Interest + Marketplace Availability */}
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-12">
          <FadeUp className="xl:col-span-4">
            <ArtisanCard
              artisan={product.artisanProfile}
              experienceYears={product.experienceYears}
            />
          </FadeUp>
          <FadeUp delay={0.06} className="xl:col-span-4">
            <BuyerInterest interest={product.marketInterest} />
          </FadeUp>
          <FadeUp delay={0.12} className="md:col-span-2 xl:col-span-4">
            <MarketplaceAvailability availableFor={product.availableFor} />
          </FadeUp>
        </div>

        {/* Related Products */}
        <FadeUp delay={0.06}>
          <RelatedProducts
            products={relatedProducts}
            favorites={savedIds}
            onToggleFavorite={handleToggleSave}
          />
        </FadeUp>

        <p className="border-t border-[#E8E0D4] pt-5 text-center text-xs text-[#7A6F62]">
          Product specifications, pricing guidance, and buyer interest values are sample frontend data ready for backend integration.
        </p>
      </div>

      {/* Mobile Sticky Bottom Action Bar */}
      {!isOwnProduct && (
        <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-2.5 border-t border-[#E8E0D4] bg-[#FAF7F2]/95 px-4 py-3 shadow-[0_-10px_30px_-14px_rgba(30,26,22,0.18)] backdrop-blur-md md:hidden">
          <div className="min-w-0 pr-1">
            <p className="text-[10px] font-medium text-[#7A6F62]">
              {purchaseState.isOutOfStock
                ? t('product.outOfStock')
                : `${purchaseState.quantity} × ${formatINR(purchaseState.unitPrice)}`}
            </p>
            <p className="font-display text-lg font-medium leading-none text-[#1E1A16]">
              {purchaseState.isOutOfStock
                ? formatINR(product.price)
                : formatINR(purchaseState.quantity * purchaseState.unitPrice)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleToggleSave(product.slug || product.id)}
            aria-label={isSaved ? 'Remove from saved' : 'Save product'}
            className={cn(
              'flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition cursor-pointer',
              isSaved
                ? 'border-[#EBCAB9] bg-[#FCF4F0] text-[#B8502C]'
                : 'border-[#D7CCB9] bg-white text-[#52493F]'
            )}
          >
            <Heart className={cn('h-5 w-5', isSaved && 'fill-[#B8502C]')} aria-hidden="true" />
          </button>
          <Button
            type="button"
            variant="primary"
            size="md"
            leftIcon={ShoppingBag}
            disabled={purchaseState.isOutOfStock}
            onClick={handleBuy}
            className="flex-1"
          >
            {purchaseState.isOutOfStock ? t('product.outOfStock') : t('product.buyNow')}
          </Button>
        </div>
      )}

      {/* Contact Artisan Placeholder Modal */}
      <Modal
        open={contactOpen}
        onClose={() => setContactOpen(false)}
        title={`Contact ${product.artisan}`}
        description="Send an inquiry about bulk pricing, custom colors, or order availability (UI placeholder)."
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3 rounded-2xl border border-[#E8E0D4] bg-white p-3.5 text-xs">
            <Phone className="h-4 w-4 shrink-0 text-[#1F3B34]" aria-hidden="true" />
            <span className="text-[#52493F]">
              Direct artisan messaging will connect here once backend APIs are enabled.
            </span>
          </div>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-[#1E1A16]">
              Your Message
            </span>
            <textarea
              rows={3}
              defaultValue={`Hi ${product.artisan}, I’m interested in “${product.name}”. Please share availability details.`}
              className="w-full rounded-2xl border border-[#D7CCB9] bg-white px-3.5 py-2.5 text-sm text-[#1E1A16] focus:border-[#B8502C] focus:outline-none"
            />
          </label>

          <div className="flex flex-col gap-2.5 sm:flex-row">
            <Button
              type="button"
              variant="primary"
              size="md"
              className="w-full"
              onClick={() => setContactOpen(false)}
            >
              Send Inquiry (Demo)
            </Button>
            <Button
              type="button"
              variant="outline"
              size="md"
              className="w-full"
              onClick={() => setContactOpen(false)}
            >
              Close
            </Button>
          </div>
        </div>
      </Modal>
    </SmartShell>
  );
}
