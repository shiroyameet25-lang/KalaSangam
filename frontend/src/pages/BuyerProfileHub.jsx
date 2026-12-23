import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Building2,
  CheckCircle2,
  Globe,
  Handshake,
  Heart,
  Mail,
  MapPin,
  Package,
  Phone,
  Search,
  ShoppingBag,
  ShoppingCart,
  SlidersHorizontal,
  Trash2,
  User,
} from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { BuyerAccountHeader } from '../components/buyer/BuyerAccountHeader';
import { BuyerEditProfileModal } from '../components/buyer/BuyerEditProfileModal';
import { BuyerSettingsPanel } from '../components/buyer/BuyerSettingsPanel';
import { SavedAddressesSection } from '../components/buyer/SavedAddressesSection';
import { DealStatusBadge } from '../components/deals/DealStatusBadge';
import { DealDetailModal } from '../components/deals/DealDetailModal';
import { MakeOfferModal } from '../components/deals/MakeOfferModal';
import { RejectOfferModal } from '../components/deals/RejectOfferModal';
import { EmptyState } from '../components/common/EmptyState';
import { CraftVisualPlaceholder } from '../components/common/CraftVisualPlaceholder';
import { ProductImage } from '../components/product/ProductImage';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import { useDeals } from '../context/DealsContext';
import { useCommerce } from '../context/CommerceContext';
import { useLanguage } from '../hooks/useLanguage';
import { getProductPricing } from '../services/productService';
import { ALL_ORDER_STATUSES, statusToKey } from '../services/orderService';
import { FadeUp } from '../components/common/MotionPrimitives';
import { formatINR } from '../utils/formatters';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { cn } from '../utils/cn';

/**
 * KalaSangam B2B Buyer Account Center.
 * Strictly separates:
 *   Profile      = WHO the buyer is (Identity, Contact, Buyer/Business Info, Preferences)
 *   My Purchases = Orders placed by this buyer
 *   My Deals     = Negotiations involving this buyer
 *   Saved        = Wishlist products saved by this buyer
 *   Cart         = Separate commerce route (/buyer/cart)
 *   Settings     = Account controls, preferences, privacy, addresses, logout
 */
export function BuyerProfileHub({ tab = 'profile' }) {
  const { t, language, availableLanguages } = useLanguage();
  const navigate = useNavigate();
  const {
    user,
    savedIds,
    craftInterests,
    savedAddresses,
    toggleSaved,
    setInterests,
    updateUserProfile,
    addAddress,
    updateAddress,
    removeAddress,
    logout,
  } = useAuth();
  const { products: liveProducts } = useCatalog();
  const { deals, counterOffer, acceptDeal, rejectDeal } = useDeals();
  const {
    orders: commerceOrders,
    cartCount,
    stockMap,
    addToCart,
    startNegotiatedPurchase,
    showToast,
  } = useCommerce();

  const currentBuyerId = user?.id || '';
  const isBusiness = user?.buyerType === 'business' || user?.buyerType === 'b2b';

  const titles = {
    profile: t('buyerProfile.title'),
    orders: t('buyerProfile.ordersTab'),
    purchases: t('buyerProfile.ordersTab'),
    deals: t('buyerProfile.myDeals'),
    saved: t('buyerProfile.savedProducts'),
    addresses: t('profile.tabAddresses'),
    settings: t('buyerProfile.settings'),
  };
  useDocumentTitle(titles[tab] || 'Buyer Account Center');

  const [editProfileOpen, setEditProfileOpen] = useState(false);

  // My Purchases filters & search
  const [purchaseFilter, setPurchaseFilter] = useState('All');
  const [purchaseSearch, setPurchaseSearch] = useState('');

  // My Deals filter & modals
  const [dealsFilter, setDealsFilter] = useState('all'); // 'all' | 'active' | 'pending' | 'completed'
  const [selectedDeal, setSelectedDeal] = useState(null);
  const [counterTarget, setCounterTarget] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [acceptTarget, setAcceptTarget] = useState(null);

  // Saved Products filter
  const [savedFilter, setSavedFilter] = useState('all'); // 'all' | 'available' | 'out'

  // Filter all commerce data strictly by current buyer ID
  const buyerOrders = useMemo(() => {
    return commerceOrders.filter(
      (o) => o.buyerId === currentBuyerId || o.buyerId === 'guest-buyer'
    );
  }, [commerceOrders, currentBuyerId]);

  const filteredPurchases = useMemo(() => {
    const q = purchaseSearch.trim().toLowerCase();
    return buyerOrders.filter((o) => {
      const matchStatus = purchaseFilter === 'All' || o.status === purchaseFilter;
      if (!matchStatus) return false;
      if (!q) return true;
      const inId = o.id.toLowerCase().includes(q);
      const inItems = (o.items || []).some(
        (i) =>
          (i.productName || '').toLowerCase().includes(q) ||
          (i.artisanName || '').toLowerCase().includes(q)
      );
      return inId || inItems;
    });
  }, [buyerOrders, purchaseFilter, purchaseSearch]);

  const buyerDeals = useMemo(() => {
    return deals.filter((d) => d.buyerId === currentBuyerId);
  }, [deals, currentBuyerId]);

  const filteredDeals = useMemo(() => {
    if (dealsFilter === 'active') {
      return buyerDeals.filter((d) => d.status === 'counter_offer');
    }
    if (dealsFilter === 'pending') {
      return buyerDeals.filter((d) => d.status === 'pending');
    }
    if (dealsFilter === 'completed') {
      return buyerDeals.filter(
        (d) => d.status === 'deal_confirmed' || d.status === 'rejected'
      );
    }
    return buyerDeals;
  }, [buyerDeals, dealsFilter]);

  const activeDealsCount = buyerDeals.filter(
    (d) => d.status === 'pending' || d.status === 'counter_offer'
  ).length;

  const savedProducts = useMemo(() => {
    const list = liveProducts
      .filter((p) => savedIds.includes(p.slug) || savedIds.includes(p.id) || savedIds.includes(p.dbId))
      .map((p) => ({
        ...p,
        pricing: getProductPricing(p, stockMap),
      }));
    if (savedFilter === 'available') return list.filter((p) => !p.pricing.isOutOfStock);
    if (savedFilter === 'out') return list.filter((p) => p.pricing.isOutOfStock);
    return list;
  }, [liveProducts, savedIds, stockMap, savedFilter]);

  const currentLangLabel =
    availableLanguages.find((l) => l.code === language)?.native || 'English';

  const purchaseTypePrefs = user?.preferences?.purchaseTypes || ['direct', 'bulk'];

  const handleSaveProfile = (updates, nextCategories) => {
    updateUserProfile(updates);
    if (Array.isArray(nextCategories)) {
      setInterests(nextCategories);
    }
    showToast(t('toasts.profileUpdated'), 'success');
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <Layout>
      <div className="mx-auto max-w-6xl space-y-8 px-5 py-8 sm:px-8 sm:py-11">
        <BuyerAccountHeader
          user={user}
          craftInterests={craftInterests}
          counts={{
            purchases: buyerOrders.length,
            activeDeals: activeDealsCount,
            saved: savedIds.length,
            cart: cartCount,
          }}
          onEditProfile={() => setEditProfileOpen(true)}
        />

        {/* ==================== TAB 1: MAIN PROFILE (IDENTITY ONLY) ==================== */}
        {tab === 'profile' && (
          <FadeUp className="grid gap-6 md:grid-cols-2">
            {/* 1. About You */}
            <section className="rounded-[24px] border border-[#E6DDD0] bg-white p-6">
              <div className="flex items-center gap-2 border-b border-[#F2ECE1] pb-3.5">
                <User className="h-4 w-4 text-[#1F3B34]" aria-hidden="true" />
                <h2 className="font-display text-xl font-medium text-[#1E1A16]">
                  {t('buyerProfile.aboutYou')}
                </h2>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-[#52493F]">
                {user?.bio || t('buyerProfile.completeProfileDesc')}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Badge tone="forest">
                  {isBusiness
                    ? t('buyerProfile.businessBuyer')
                    : t('buyerProfile.individualBuyer')}
                </Badge>
                {user?.memberSince && (
                  <Badge tone="neutral">
                    {t('profile.memberSince')} {user.memberSince}
                  </Badge>
                )}
              </div>
            </section>

            {/* 2. Contact Information */}
            <section className="rounded-[24px] border border-[#E6DDD0] bg-white p-6">
              <div className="flex items-center gap-2 border-b border-[#F2ECE1] pb-3.5">
                <Mail className="h-4 w-4 text-[#1F3B34]" aria-hidden="true" />
                <h2 className="font-display text-xl font-medium text-[#1E1A16]">
                  {t('buyerProfile.contactInformation')}
                </h2>
              </div>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <dt className="inline-flex items-center gap-1.5 text-xs text-[#7A6F62]">
                    <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                    {t('buyerProfile.email')}
                  </dt>
                  <dd className="truncate font-semibold text-[#1E1A16]">
                    {user?.email || user?.contact?.email || t('buyerProfile.notProvided')}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="inline-flex items-center gap-1.5 text-xs text-[#7A6F62]">
                    <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                    {t('buyerProfile.phone')}
                  </dt>
                  <dd className="font-semibold text-[#1E1A16]">
                    {user?.contact?.phone || t('buyerProfile.notProvided')}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="inline-flex items-center gap-1.5 text-xs text-[#7A6F62]">
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    {t('buyerProfile.location')}
                  </dt>
                  <dd className="font-semibold text-[#1E1A16]">
                    {user?.location || t('buyerProfile.notProvided')}
                  </dd>
                </div>
              </dl>
            </section>

            {/* 3. Buyer Information */}
            <section className="rounded-[24px] border border-[#E6DDD0] bg-white p-6">
              <div className="flex items-center gap-2 border-b border-[#F2ECE1] pb-3.5">
                <ShoppingBag className="h-4 w-4 text-[#1F3B34]" aria-hidden="true" />
                <h2 className="font-display text-xl font-medium text-[#1E1A16]">
                  {t('buyerProfile.buyerInformation')}
                </h2>
              </div>
              <dl className="mt-4 space-y-3 text-sm">
                <div>
                  <dt className="text-xs text-[#7A6F62]">{t('buyerProfile.buyerType')}</dt>
                  <dd className="mt-0.5 font-semibold text-[#1E1A16]">
                    {isBusiness
                      ? t('buyerProfile.businessBuyer')
                      : t('buyerProfile.individualBuyer')}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#7A6F62]">{t('buyerProfile.preferredCategories')}</dt>
                  <dd className="mt-2 flex flex-wrap gap-1.5">
                    {craftInterests.length > 0 ? (
                      craftInterests.map((c) => (
                        <Badge key={c} tone="forest">{c}</Badge>
                      ))
                    ) : (
                      <span className="text-xs text-[#7A6F62]">{t('buyerProfile.notProvided')}</span>
                    )}
                  </dd>
                </div>
              </dl>
            </section>

            {/* 4. Business Identity (optional — supports Individual or Business Buyer) */}
            <section className="rounded-[24px] border border-[#E6DDD0] bg-white p-6">
              <div className="flex items-center gap-2 border-b border-[#F2ECE1] pb-3.5">
                <Building2 className="h-4 w-4 text-[#1F3B34]" aria-hidden="true" />
                <h2 className="font-display text-xl font-medium text-[#1E1A16]">
                  {t('buyerProfile.businessInformation')}
                </h2>
              </div>
              {isBusiness ? (
                <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs text-[#7A6F62]">{t('buyerProfile.businessName')}</dt>
                    <dd className="mt-0.5 font-semibold text-[#1E1A16]">
                      {user?.business?.businessName || t('buyerProfile.notProvided')}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#7A6F62]">{t('buyerProfile.businessCategory')}</dt>
                    <dd className="mt-0.5 font-semibold text-[#1E1A16]">
                      {user?.business?.businessCategory || t('buyerProfile.notProvided')}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#7A6F62]">{t('buyerProfile.gstPlaceholder')}</dt>
                    <dd className="mt-0.5 font-mono text-xs font-semibold text-[#1E1A16]">
                      {user?.business?.gstId || t('buyerProfile.notProvided')}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#7A6F62]">{t('buyerProfile.website')}</dt>
                    <dd className="mt-0.5 truncate font-semibold text-[#1F3B34]">
                      {user?.business?.website || t('buyerProfile.notProvided')}
                    </dd>
                  </div>
                </dl>
              ) : (
                <div className="mt-4 space-y-3">
                  <p className="text-xs leading-relaxed text-[#52493F]">
                    {t('buyerProfile.individualNote')}
                  </p>
                  <button
                    type="button"
                    onClick={() => setEditProfileOpen(true)}
                    className="text-xs font-semibold text-[#1F3B34] underline-offset-4 hover:underline cursor-pointer"
                  >
                    {t('buyerProfile.editProfile')} →
                  </button>
                </div>
              )}
            </section>

            {/* 5. Preferences (full-width clean identity card) */}
            <section className="rounded-[24px] border border-[#E6DDD0] bg-white p-6 md:col-span-2">
              <div className="flex items-center gap-2 border-b border-[#F2ECE1] pb-3.5">
                <SlidersHorizontal className="h-4 w-4 text-[#1F3B34]" aria-hidden="true" />
                <h2 className="font-display text-xl font-medium text-[#1E1A16]">
                  {t('buyerProfile.preferences')}
                </h2>
              </div>
              <div className="mt-4 grid gap-4 text-sm sm:grid-cols-3">
                <div>
                  <p className="text-xs text-[#7A6F62]">{t('buyerProfile.preferredPurchaseTypes')}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {purchaseTypePrefs.map((id) => (
                      <Badge key={id} tone="zari">
                        {id === 'direct'
                          ? t('buyerProfile.purchaseTypeDirect')
                          : id === 'bulk'
                          ? t('buyerProfile.purchaseTypeBulk')
                          : t('buyerProfile.purchaseTypeNegotiated')}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs text-[#7A6F62]">{t('buyerProfile.preferredLanguage')}</p>
                  <p className="mt-2 inline-flex items-center gap-1.5 font-semibold text-[#1E1A16]">
                    <Globe className="h-4 w-4 text-[#1F3B34]" aria-hidden="true" />
                    {currentLangLabel}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#7A6F62]">{t('buyerProfile.preferredCategories')}</p>
                  <p className="mt-2 font-semibold text-[#1E1A16]">
                    {craftInterests.length > 0
                      ? craftInterests.slice(0, 4).join(' · ')
                      : t('buyerProfile.notProvided')}
                  </p>
                </div>
              </div>
            </section>
          </FadeUp>
        )}

        {/* ==================== TAB 2: ORDERS ==================== */}
        {(tab === 'orders' || tab === 'purchases') && (
          <FadeUp className="space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap gap-1.5">
                {['All', ...ALL_ORDER_STATUSES].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setPurchaseFilter(st)}
                    className={cn(
                      'min-h-[34px] rounded-full border px-3 text-xs font-semibold transition cursor-pointer',
                      purchaseFilter === st
                        ? 'border-[#1F3B34] bg-[#1F3B34] text-white'
                        : 'border-[#E5DCCD] bg-white text-[#52493F] hover:border-[#1F3B34]/40'
                    )}
                  >
                    {st === 'All' ? t('orders.filterAll') : t(`orders.statuses.${statusToKey(st)}`)}
                  </button>
                ))}
              </div>

              <label className="relative min-w-[220px]">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7A6F62]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={purchaseSearch}
                  onChange={(e) => setPurchaseSearch(e.target.value)}
                  placeholder={t('buyerProfile.searchPurchasesPlaceholder')}
                  className="min-h-[38px] w-full rounded-full border border-[#DFD5C5] bg-white pl-9 pr-4 text-xs text-[#1E1A16] focus:border-[#1F3B34] focus:outline-none"
                />
              </label>
            </div>

            {filteredPurchases.length === 0 ? (
              <EmptyState
                icon={Package}
                title={t('orders.myPurchasesEmpty')}
                description={t('orders.myPurchasesEmptyDesc')}
                actionLabel={t('cart.continueShopping')}
                actionTo="/marketplace"
              />
            ) : (
              <div className="space-y-3.5">
                {filteredPurchases.map((order) => {
                  const first = order.items?.[0];
                  const qty = (order.items || []).reduce((s, i) => s + (Number(i.quantity) || 0), 0);
                  const unitPrice = first?.unitPrice ?? first?.agreedPrice ?? first?.listedPrice ?? 0;
                  const isNegotiated = order.purchaseType === 'negotiated';
                  return (
                    <article
                      key={order.id}
                      className="flex flex-col gap-4 rounded-[22px] border border-[#E6DDD0] bg-white p-5 transition hover:border-[#D7CCB9] sm:flex-row sm:items-center"
                    >
                      <Link
                        to={`/buyer/orders/${order.id}`}
                        className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-[#F2ECE1]"
                      >
                        {first?.productImage ? (
                          <ProductImage
                            image={first.productImage}
                            alt={first.productName}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <CraftVisualPlaceholder compact />
                        )}
                      </Link>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-[#1E1A16]">
                            {order.id}
                          </span>
                          <Badge tone={isNegotiated ? 'terracotta' : 'forest'}>
                            {isNegotiated
                              ? t('orders.negotiatedPurchase')
                              : t('orders.directPurchase')}
                          </Badge>
                          <Badge tone="neutral">
                            {t(`orders.statuses.${statusToKey(order.status)}`)}
                          </Badge>
                        </div>
                        <Link to={`/buyer/orders/${order.id}`}>
                          <h3 className="font-display text-xl font-medium text-[#1E1A16] hover:text-[#1F3B34]">
                            {first?.productName}
                            {order.items.length > 1 && (
                              <span className="ml-1.5 text-sm font-normal text-[#7A6F62]">
                                +{order.items.length - 1}
                              </span>
                            )}
                          </h3>
                        </Link>
                        <p className="text-xs text-[#52493F]">
                          {first?.artisanName} · {qty} {t('common.pieces')} ·{' '}
                          {t('buyerProfile.unitPrice')}: {formatINR(unitPrice)} ·{' '}
                          <strong className="text-[#1E1A16]">{formatINR(order.total)}</strong> ·{' '}
                          {order.createdAt}
                        </p>
                      </div>
                      <Button to={`/buyer/orders/${order.id}`} variant="outline" size="sm">
                        {t('orders.viewOrder')}
                      </Button>
                    </article>
                  );
                })}
              </div>
            )}
          </FadeUp>
        )}

        {/* ==================== TAB 3: MY DEALS ==================== */}
        {tab === 'deals' && (
          <FadeUp className="space-y-5">
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'all', label: t('buyerProfile.dealsTabs.all') },
                { id: 'active', label: t('buyerProfile.dealsTabs.active') },
                { id: 'pending', label: t('buyerProfile.dealsTabs.pending') },
                { id: 'completed', label: t('buyerProfile.dealsTabs.completed') },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setDealsFilter(item.id)}
                  className={cn(
                    'min-h-[34px] rounded-full border px-3.5 text-xs font-semibold transition cursor-pointer',
                    dealsFilter === item.id
                      ? 'border-[#1F3B34] bg-[#1F3B34] text-white'
                      : 'border-[#E5DCCD] bg-white text-[#52493F]'
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {filteredDeals.length === 0 ? (
              <EmptyState
                icon={Handshake}
                title={t('buyerProfile.noDealsTitle')}
                description={t('buyerProfile.noDealsDesc')}
                actionLabel={t('cart.continueShopping')}
                actionTo="/marketplace"
              />
            ) : (
              <div className="space-y-3.5">
                {filteredDeals.map((deal) => {
                  const isConfirmed = deal.status === 'deal_confirmed';
                  const canRespond =
                    !isConfirmed &&
                    deal.status !== 'rejected' &&
                    deal.currentOffer?.senderRole === 'artisan';
                  const buyerFirstOffer = deal.history?.find((h) => h.senderRole === 'buyer');
                  return (
                    <article
                      key={deal.id}
                      className="rounded-[22px] border border-[#E6DDD0] bg-white p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <DealStatusBadge status={deal.status} />
                        <span className="font-mono text-[11px] text-[#7A6F62]">{deal.updatedAt}</span>
                      </div>

                      <div>
                        <h3 className="font-display text-xl font-medium text-[#1E1A16]">
                          {deal.productName}
                        </h3>
                        <p className="text-xs text-[#7A6F62]">{deal.artisanName}</p>
                      </div>

                      <div className="grid grid-cols-2 gap-3 rounded-2xl border border-[#F2ECE1] bg-[#FAF7F2] p-3.5 text-xs sm:grid-cols-4">
                        <div>
                          <p className="text-[#7A6F62]">{t('orders.listedPrice')}</p>
                          <p className="font-semibold text-[#1E1A16]">
                            {formatINR(deal.listedPrice)} {t('common.perPc')}
                          </p>
                        </div>
                        <div>
                          <p className="text-[#7A6F62]">{t('buyerProfile.yourOfferLabel')}</p>
                          <p className="font-semibold text-[#52493F]">
                            {formatINR(buyerFirstOffer?.unitPrice || deal.currentOffer.unitPrice)} {t('common.perPc')}
                          </p>
                        </div>
                        <div>
                          <p className="text-[#7A6F62]">{t('buyerProfile.currentOfferLabel')}</p>
                          <p className="font-semibold text-[#963E1F]">
                            {formatINR(isConfirmed ? deal.agreedPrice : deal.currentOffer.unitPrice)} {t('common.perPc')}
                          </p>
                        </div>
                        <div>
                          <p className="text-[#7A6F62]">{t('deals.quantity')}</p>
                          <p className="font-semibold text-[#1E1A16]">
                            {isConfirmed ? deal.agreedQuantity : deal.currentOffer.quantity} {t('common.pcs')}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <Button type="button" variant="outline" size="sm" onClick={() => setSelectedDeal(deal)}>
                          {t('buyerProfile.viewDeal')}
                        </Button>

                        {canRespond && (
                          <>
                            <Button
                              type="button"
                              variant="primary"
                              size="sm"
                              className="bg-[#1F3B34] text-white hover:bg-[#172C26]"
                              onClick={() => setAcceptTarget(deal)}
                            >
                              {t('deals.accept')} {formatINR(deal.currentOffer.unitPrice)}
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => setCounterTarget(deal)}
                            >
                              {t('buyerProfile.continueNegotiation')}
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="text-[#963E1F]"
                              onClick={() => setRejectTarget(deal)}
                            >
                              {t('deals.reject')}
                            </Button>
                          </>
                        )}

                        {isConfirmed && (
                          <Button
                            type="button"
                            variant="primary"
                            size="sm"
                            leftIcon={ShoppingBag}
                            onClick={() => {
                              const draft = startNegotiatedPurchase(deal);
                              if (draft) navigate('/buyer/checkout');
                            }}
                          >
                            {t('orders.proceedToPurchase')}
                          </Button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </FadeUp>
        )}

        {/* ==================== TAB 4: SAVED PRODUCTS ==================== */}
        {tab === 'saved' && (
          <FadeUp className="space-y-5">
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'all', label: t('buyerProfile.savedFilters.all') },
                { id: 'available', label: t('buyerProfile.savedFilters.available') },
                { id: 'out', label: t('buyerProfile.savedFilters.outOfStock') },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setSavedFilter(f.id)}
                  className={cn(
                    'min-h-[34px] rounded-full border px-3.5 text-xs font-semibold transition cursor-pointer',
                    savedFilter === f.id
                      ? 'border-[#1F3B34] bg-[#1F3B34] text-white'
                      : 'border-[#E5DCCD] bg-white text-[#52493F]'
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {savedProducts.length === 0 ? (
              <EmptyState
                icon={Heart}
                title={t('buyerProfile.noSavedTitle')}
                description={t('buyerProfile.noSavedDesc')}
                actionLabel={t('cart.continueShopping')}
                actionTo="/marketplace"
              />
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {savedProducts.map((p) => (
                  <article
                    key={p.id}
                    className="flex h-full flex-col overflow-hidden rounded-[22px] border border-[#E6DDD0] bg-white"
                  >
                    <Link to={`/marketplace/product/${p.id}`} className="relative aspect-[4/3.2] bg-[#F2ECE1]">
                      <ProductImage
                        image={p.images?.length ? p.images : p.image}
                        alt={p.name}
                        className="h-full w-full object-cover"
                      />
                      {p.pricing.isOutOfStock && (
                        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#963E1F]">
                          {t('product.outOfStock')}
                        </span>
                      )}
                    </Link>

                    <div className="flex flex-1 flex-col p-4">
                      <Link to={`/marketplace/product/${p.id}`}>
                        <h3 className="font-display text-lg font-medium leading-snug text-[#1E1A16] hover:text-[#963E1F]">
                          {p.name}
                        </h3>
                      </Link>
                      <p className="mt-0.5 text-xs text-[#7A6F62]">{p.artisanName || p.artisan}</p>

                      <div className="mt-3 flex items-baseline justify-between gap-2 text-xs">
                        <span className="text-base font-semibold text-[#1E1A16]">
                          {formatINR(p.pricing.listedPrice)}
                        </span>
                        <span className="text-[#52493F]">
                          {t('product.moq')}: <strong>{p.pricing.moq}</strong> ·{' '}
                          {p.pricing.isOutOfStock
                            ? t('product.outOfStock')
                            : `${p.pricing.availableStock} ${t('common.pcs')}`}
                        </span>
                      </div>

                      <div className="mt-auto grid grid-cols-[1fr_1fr_auto] gap-2 pt-4">
                        <Link
                          to={`/marketplace/product/${p.id}`}
                          className="inline-flex min-h-[36px] items-center justify-center rounded-full border border-[#DFD5C5] px-2 text-[11px] font-semibold text-[#1E1A16] hover:border-[#1E1A16]"
                        >
                          {t('buyerProfile.viewProduct')}
                        </Link>
                        <button
                          type="button"
                          disabled={p.pricing.isOutOfStock}
                          onClick={() => addToCart(p, Math.min(p.pricing.moq, p.pricing.availableStock))}
                          className="inline-flex min-h-[36px] items-center justify-center gap-1 rounded-full bg-[#B8502C] px-2 text-[11px] font-semibold text-white hover:bg-[#963E1F] disabled:cursor-not-allowed disabled:bg-[#D7CCB9] cursor-pointer"
                        >
                          <ShoppingCart className="h-3 w-3" aria-hidden="true" />
                          <span>{t('product.addToCart')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleSaved(p.id)}
                          aria-label={`${t('cart.remove')} ${p.name}`}
                          className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E6DDD0] text-[#7A6F62] hover:border-[#963E1F] hover:text-[#963E1F] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </FadeUp>
        )}

        {/* ==================== TAB 5: ADDRESSES ==================== */}
        {tab === 'addresses' && (
          <FadeUp>
            <SavedAddressesSection
              addresses={savedAddresses}
              onAdd={addAddress}
              onUpdate={updateAddress}
              onRemove={removeAddress}
            />
          </FadeUp>
        )}

        {/* ==================== TAB 6: SETTINGS ==================== */}
        {tab === 'settings' && (
          <FadeUp className="space-y-8">
            <BuyerSettingsPanel
              user={user}
              onUpdatePreferences={(nextPrefs) => updateUserProfile({ preferences: nextPrefs })}
              onLogout={handleLogout}
            />
            <SavedAddressesSection
              addresses={savedAddresses}
              onAdd={addAddress}
              onUpdate={updateAddress}
              onRemove={removeAddress}
            />
          </FadeUp>
        )}
      </div>

      {/* Modals */}
      <BuyerEditProfileModal
        open={editProfileOpen}
        onClose={() => setEditProfileOpen(false)}
        user={user}
        craftInterests={craftInterests}
        onSave={handleSaveProfile}
      />

      <DealDetailModal
        deal={selectedDeal}
        viewerRole="buyer"
        onClose={() => setSelectedDeal(null)}
        onAccept={(d) => { setSelectedDeal(null); setAcceptTarget(d); }}
        onCounter={(d) => { setSelectedDeal(null); setCounterTarget(d); }}
        onReject={(d) => { setSelectedDeal(null); setRejectTarget(d); }}
      />

      <MakeOfferModal
        open={Boolean(counterTarget)}
        onClose={() => setCounterTarget(null)}
        mode="counter"
        productName={counterTarget?.productName || ''}
        listedPrice={counterTarget?.listedPrice || 850}
        moq={10}
        stock={500}
        initialQuantity={counterTarget?.currentOffer?.quantity || 100}
        initialPrice={Math.round(((counterTarget?.currentOffer?.unitPrice || 750) * 0.96) / 10) * 10}
        onSubmit={(payload) => {
          if (!counterTarget) return;
          counterOffer(counterTarget.id, {
            senderRole: 'buyer',
            senderName: user?.name || 'Demo Buyer',
            ...payload,
          });
        }}
      />

      <RejectOfferModal
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        onConfirm={(reason) => {
          if (!rejectTarget) return;
          rejectDeal(rejectTarget.id, {
            actorRole: 'buyer',
            actorName: user?.name || 'Demo Buyer',
            reason,
          });
        }}
      />

      <Modal open={Boolean(acceptTarget)} onClose={() => setAcceptTarget(null)} title={t('deals.acceptDealTitle')}>
        {acceptTarget && (
          <div className="space-y-4 text-sm">
            <div className="rounded-2xl bg-[#F2F7F4] p-4">
              <p>
                <strong>{acceptTarget.currentOffer.quantity} {t('common.pcs')}</strong> ×{' '}
                {formatINR(acceptTarget.currentOffer.unitPrice)}
              </p>
              <p className="font-display text-xl font-medium text-[#1F3B34]">
                {t('deals.totalDealValue')}: {formatINR(acceptTarget.currentOffer.total)}
              </p>
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="outline" size="md" onClick={() => setAcceptTarget(null)} className="flex-1">
                {t('common.cancel')}
              </Button>
              <Button
                type="button"
                variant="primary"
                size="md"
                className="flex-1 bg-[#1F3B34] text-white"
                onClick={() => {
                  acceptDeal(acceptTarget.id, {
                    actorRole: 'buyer',
                    actorName: user?.name || 'Demo Buyer',
                  });
                  setAcceptTarget(null);
                }}
              >
                {t('deals.confirmAccept')}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </Layout>
  );
}
