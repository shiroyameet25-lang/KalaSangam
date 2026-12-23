import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BadgeCheck,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  Handshake,
  Layers,
  MapPin,
  MessageSquare,
  Package,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { SmartShell } from '../components/layout/SmartShell';
import { ProductCard } from '../components/marketplace/ProductCard';
import { MakeOfferModal } from '../components/deals/MakeOfferModal';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/common/EmptyState';
import { FadeUp } from '../components/common/MotionPrimitives';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import { useDeals } from '../context/DealsContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { cn } from '../utils/cn';

/**
 * PUBLIC ARTISAN BUSINESS PROFILE (Storefront) — Route: /artisan/:id
 * Strictly separated from PrivateArtisanProfile (/artisan/profile).
 * Displays ONLY intentionally public business, craft, and product catalog data.
 * Never exposes private email, phone, address, account settings, or sales.
 */
export function PublicArtisanProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { savedIds, toggleSaved, isAuthenticated, isBuyer, user, openRoleModal } = useAuth();
  const { products: liveProducts, getArtisanByKey, loading: catalogLoading } = useCatalog();
  const { createOffer } = useDeals();

  const artisan = useMemo(() => {
    const raw = getArtisanByKey(id);
    if (!raw) return null;
    return {
      ...raw,
      category: raw.category || raw.craftSpecialization || 'Traditional Crafts',
      publicBio: raw.publicBio || raw.intro || '',
      craftStory: raw.craftStory || raw.story || raw.publicBio || '',
      specialties: Array.isArray(raw.specialties) ? raw.specialties : [],
    };
  }, [getArtisanByKey, id]);

  const artisanProducts = useMemo(
    () =>
      artisan
        ? liveProducts.filter(
            (p) =>
              p.artisanSlug === artisan.slug ||
              (artisan.dbId && p.artisanDbId === artisan.dbId)
          )
        : [],
    [artisan, liveProducts]
  );

  useDocumentTitle(
    artisan
      ? `${artisan.businessName} — ${artisan.displayName}`
      : 'Artisan Storefront Not Found'
  );

  const [contactOpen, setContactOpen] = useState(false);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [inquirySent, setInquirySent] = useState(false);
  const productsRef = useRef(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setContactOpen(false);
    setQuoteOpen(false);
    setInquirySent(false);
  }, [id]);

  if (catalogLoading && !artisan) {
    return (
      <SmartShell title="Loading storefront…" subtitle="Fetching public artisan catalog from KalaBackend.">
        <div className="py-12 text-center text-sm text-[#7A6F62]">Loading artisan storefront…</div>
      </SmartShell>
    );
  }

  if (!artisan) {
    return (
      <SmartShell
        title="Artisan Not Found"
        subtitle="We couldn’t find that public artisan storefront."
      >
        <div className="py-10">
          <EmptyState
            title="Artisan storefront not found"
            description="This public artisan profile does not exist in our marketplace directory."
            actionLabel="Back to Marketplace"
            actionTo="/marketplace"
          />
        </div>
      </SmartShell>
    );
  }

  const primaryQuoteProduct = artisanProducts[0] || null;

  const handleRequestQuote = () => {
    if (!isAuthenticated) {
      openRoleModal();
      return;
    }
    if (primaryQuoteProduct) {
      setQuoteOpen(true);
    } else {
      setContactOpen(true);
    }
  };

  const handleSubmitQuote = ({ quantity, unitPrice, message }) => {
    if (!primaryQuoteProduct) return;
    createOffer({
      product: primaryQuoteProduct,
      buyer: user,
      quantity,
      unitPrice,
      message,
    });
    if (isBuyer) navigate('/my-deals');
  };

  const businessSpecs = [
    { label: 'Business Name', value: artisan.businessName, icon: Building2 },
    { label: 'Craft Category', value: artisan.category, icon: Layers },
    { label: 'Specialization', value: artisan.craftSpecialization, icon: Briefcase },
    { label: 'Region', value: `${artisan.city}, ${artisan.state} · ${artisan.region}`, icon: MapPin },
    { label: 'Years of Experience', value: `${artisan.yearsOfExperience} years`, icon: Star },
    { label: 'Production Capacity', value: artisan.productionCapacity, icon: Package },
    { label: 'Minimum Order Quantity', value: `${artisan.minimumOrderQuantity} pieces`, icon: Package },
    { label: 'Bulk Orders', value: artisan.bulkOrdersSupported ? 'Supported' : 'On request', icon: Handshake },
    { label: 'Custom Orders', value: artisan.customOrdersSupported ? 'Supported' : 'Standard catalog', icon: CheckCircle2 },
    { label: 'Processing Time', value: artisan.processingTime, icon: Clock },
  ];

  return (
    <SmartShell
      title={artisan.businessName}
      subtitle={`${artisan.displayName} · ${artisan.city}, ${artisan.state}`}
    >
      <div className="space-y-8 lg:space-y-10">
        {/* Back Breadcrumb */}
        <FadeUp className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-medium text-[#7A6F62]">
            <Link to="/marketplace" className="hover:text-[#1E1A16]">Marketplace</Link>
            <span>/</span>
            <span className="text-[#1E1A16]">{artisan.businessName}</span>
          </div>
          <Button to="/marketplace" variant="ghost" size="sm" leftIcon={ArrowLeft}>
            Back to Marketplace
          </Button>
        </FadeUp>

        {/* Storefront Hero */}
        <FadeUp>
          <section className="overflow-hidden rounded-[28px] border border-[#E8E0D4] bg-white shadow-[0_2px_12px_-2px_rgba(30,26,22,0.04)]">
            <div className="relative h-44 w-full bg-gradient-to-br from-[#F4EDE2] via-[#ECE0CF] to-[#DFCEB6] sm:h-56">
              {artisan.cover && (
                <img
                  src={artisan.cover}
                  alt={artisan.businessName}
                  className="h-full w-full object-cover"
                />
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#1E1A16]/55 via-[#1E1A16]/15 to-transparent"
              />
              <div className="absolute left-5 top-5">
                <Badge tone="forest" icon={ShieldCheck} className="bg-white/95 backdrop-blur-sm">
                  Public Artisan Storefront
                </Badge>
              </div>
            </div>

            <div className="px-6 pb-6 sm:px-8 sm:pb-8">
              <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
                  <span
                    className={cn(
                      'relative -mt-12 flex h-24 w-24 shrink-0 items-center justify-center rounded-[24px] border-4 border-white font-display text-3xl font-medium shadow-md',
                      artisan.accent
                    )}
                  >
                    {artisan.initials}
                  </span>

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h1 className="font-display text-2xl font-medium text-[#1E1A16] sm:text-3xl">
                        {artisan.businessName}
                      </h1>
                    </div>
                    <p className="text-sm font-medium text-[#B8502C]">
                      {artisan.displayName} · {artisan.craftSpecialization}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-[#7A6F62]">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        {artisan.city}, {artisan.state} · {artisan.region}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-[#1E1A16]">
                        <Star className="h-3.5 w-3.5 fill-[#B88B4A] text-[#B88B4A]" aria-hidden="true" />
                        {artisan.rating.toFixed(1)}
                      </span>
                      <span>{artisan.yearsOfExperience} yrs experience</span>
                      <span>{artisanProducts.length} public {artisanProducts.length === 1 ? 'listing' : 'listings'}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  {artisan.publicContactEnabled && (
                    <Button
                      type="button"
                      variant="outline"
                      size="md"
                      leftIcon={MessageSquare}
                      onClick={() => setContactOpen(true)}
                    >
                      Contact Artisan
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="secondary"
                    size="md"
                    onClick={() =>
                      productsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                    }
                  >
                    Browse Products
                  </Button>
                  <Button
                    type="button"
                    variant="primary"
                    size="md"
                    leftIcon={Handshake}
                    onClick={handleRequestQuote}
                  >
                    Request Bulk Quote
                  </Button>
                </div>
              </div>
            </div>
          </section>
        </FadeUp>

        {/* About & Business Details */}
        <div className="grid gap-6 lg:grid-cols-12">
          <FadeUp className="space-y-6 lg:col-span-5">
            <section className="rounded-[24px] border border-[#E8E0D4] bg-white p-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B8502C]">
                About the Artisan
              </p>
              <h2 className="mt-1 font-display text-2xl font-medium text-[#1E1A16]">
                {artisan.displayName}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#52493F]">
                {artisan.publicBio}
              </p>

              <div className="mt-5 border-t border-[#F2ECE1] pt-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D5B26]">
                  Craft Specialization
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {artisan.specialties.map((spec) => (
                    <span
                      key={spec}
                      className="rounded-full border border-[#E8E0D4] bg-[#FAF7F2] px-3 py-1 text-xs font-medium text-[#1E1A16]"
                    >
                      {spec}
                    </span>
                  ))}
                </div>
              </div>
            </section>

            <section className="rounded-[24px] border border-[#E8E0D4] bg-[#FBF8F3] p-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1F3B34]">
                Craft Story
              </p>
              <p className="mt-2.5 text-sm leading-relaxed text-[#52493F]">
                {artisan.craftStory}
              </p>
            </section>
          </FadeUp>

          <FadeUp delay={0.05} className="lg:col-span-7">
            <section className="h-full rounded-[24px] border border-[#E8E0D4] bg-white p-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1F3B34]">
                Business Details
              </p>
              <h2 className="mt-1 font-display text-2xl font-medium text-[#1E1A16]">
                B2B Supply & Production Overview
              </h2>
              <p className="mt-1 text-xs text-[#7A6F62]">
                Public storefront information only — private contact and account records are never displayed.
              </p>

              <dl className="mt-5 grid gap-3 sm:grid-cols-2">
                {businessSpecs.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className="rounded-2xl border border-[#EFE8DC] bg-[#FAF7F2] px-4 py-3"
                    >
                      <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#7A6F62]">
                        <Icon className="h-3.5 w-3.5 text-[#B8502C]" aria-hidden="true" />
                        <span>{item.label}</span>
                      </dt>
                      <dd className="mt-1 text-sm font-semibold text-[#1E1A16]">
                        {item.value}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </section>
          </FadeUp>
        </div>

        {/* Strictly ONLY Products Belonging to This Artisan (`product.artisanId === artisan.artisanId`) */}
        <section ref={productsRef} className="scroll-mt-24 space-y-5">
          <FadeUp className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B8502C]">
                Public Catalog
              </p>
              <h2 className="mt-1 font-display text-2xl font-medium text-[#1E1A16] sm:text-[28px]">
                Products by {artisan.displayName}
              </h2>
            </div>
            <span className="text-xs font-semibold text-[#7A6F62]">
              {artisanProducts.length} {artisanProducts.length === 1 ? 'product' : 'products'}
            </span>
          </FadeUp>

          {artisanProducts.length === 0 ? (
            <EmptyState
              title="No published products yet"
              description="This artisan has not published listings in the demo marketplace yet."
              actionLabel="Browse Marketplace"
              actionTo="/marketplace"
            />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {artisanProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isFavorite={savedIds.includes(product.slug) || savedIds.includes(product.id)}
                  onToggleFavorite={toggleSaved}
                />
              ))}
            </div>
          )}
        </section>

        <p className="border-t border-[#E8E0D4] pt-5 text-center text-xs text-[#7A6F62]">
          Public business storefront view — private contact and account records are never exposed.
        </p>
      </div>

      {/* Public Contact Modal (does NOT reveal private email/phone) */}
      <Modal
        open={contactOpen}
        onClose={() => setContactOpen(false)}
        title={`Contact ${artisan.businessName}`}
        description="Send a public business inquiry directly to the artisan studio (demo)."
      >
        <div className="space-y-4">
          {inquirySent ? (
            <div className="rounded-2xl border border-[#C5D8D0] bg-[#E2ECE8] p-4 text-sm text-[#1F3B34]">
              Inquiry sent to {artisan.businessName} (demo). Private contact details remain protected.
            </div>
          ) : (
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-[#1E1A16]">
                Inquiry Message
              </span>
              <textarea
                rows={4}
                defaultValue={`Hello ${artisan.displayName}, I’m interested in sourcing handmade products from ${artisan.businessName}.`}
                className="w-full rounded-2xl border border-[#D7CCB9] bg-white px-3.5 py-2.5 text-sm text-[#1E1A16] focus:border-[#B8502C] focus:outline-none"
              />
            </label>
          )}
          <div className="flex gap-2.5">
            {!inquirySent && (
              <Button
                type="button"
                variant="primary"
                size="md"
                className="flex-1"
                onClick={() => setInquirySent(true)}
              >
                Send Inquiry (Demo)
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              size="md"
              className={inquirySent ? 'w-full' : ''}
              onClick={() => {
                setInquirySent(false);
                setContactOpen(false);
              }}
            >
              Close
            </Button>
          </div>
        </div>
      </Modal>

      {primaryQuoteProduct && (
        <MakeOfferModal
          open={quoteOpen}
          onClose={() => setQuoteOpen(false)}
          mode="offer"
          productName={primaryQuoteProduct.name}
          listedPrice={primaryQuoteProduct.price}
          moq={primaryQuoteProduct.moq || 5}
          stock={Math.max(primaryQuoteProduct.stock || 50, primaryQuoteProduct.moq || 5)}
          initialQuantity={Math.max(10, primaryQuoteProduct.moq || 10)}
          initialPrice={Math.round((primaryQuoteProduct.price * 0.88) / 10) * 10}
          onSubmit={handleSubmitQuote}
        />
      )}
    </SmartShell>
  );
}
