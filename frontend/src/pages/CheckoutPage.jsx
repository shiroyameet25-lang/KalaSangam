import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Handshake,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  User,
} from 'lucide-react';
import { SmartShell } from '../components/layout/SmartShell';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/common/EmptyState';
import { useAuth } from '../context/AuthContext';
import { useCommerce } from '../context/CommerceContext';
import { useLanguage } from '../hooks/useLanguage';
import { FadeUp } from '../components/common/MotionPrimitives';
import { ProductImage } from '../components/product/ProductImage';
import { formatINR } from '../utils/formatters';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function CheckoutPage() {
  useDocumentTitle('B2B Checkout');
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { user, savedAddresses } = useAuth();
  const { cartItems, checkoutDraft, placeOrder } = useCommerce();

  // Prefer explicit checkoutDraft (Buy Now / Negotiated Deal / Cart Checkout), fallback to live cart
  const activeSession = useMemo(() => {
    if (checkoutDraft?.items?.length) {
      return checkoutDraft;
    }
    if (cartItems.length > 0) {
      return {
        mode: 'cart',
        dealId: null,
        items: cartItems,
      };
    }
    return null;
  }, [checkoutDraft, cartItems]);

  const primaryAddress = savedAddresses?.[0] || {};

  const [buyerInfo, setBuyerInfo] = useState({
    name: user?.name || '',
    email: user?.email || user?.contact?.email || '',
    phone: user?.contact?.phone || primaryAddress.phone || '',
  });

  const [delivery, setDelivery] = useState({
    name: primaryAddress.name || user?.name || '',
    phone: primaryAddress.phone || user?.contact?.phone || '',
    address: primaryAddress.address || user?.contact?.address || '',
    city: primaryAddress.city || user?.contact?.city || '',
    state: primaryAddress.state || user?.contact?.state || '',
    pincode: primaryAddress.pincode || '',
  });

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isNegotiated = activeSession?.mode === 'negotiated';
  const items = activeSession?.items || [];
  const subtotal = items.reduce(
    (sum, item) => sum + (Number(item.subtotal) || Number(item.unitPrice) * Number(item.quantity)),
    0
  );

  const applySavedAddress = (addr) => {
    setDelivery({
      name: addr.name || buyerInfo.name,
      phone: addr.phone || buyerInfo.phone,
      address: addr.address || '',
      city: addr.city || '',
      state: addr.state || '',
      pincode: addr.pincode || '',
    });
    setError('');
  };

  const handlePlaceOrder = (event) => {
    event.preventDefault();
    if (!activeSession) return;

    if (
      !buyerInfo.name.trim() ||
      !buyerInfo.email.trim() ||
      !buyerInfo.phone.trim() ||
      !delivery.address.trim() ||
      !delivery.city.trim() ||
      !delivery.state.trim() ||
      !delivery.pincode.trim()
    ) {
      setError(t('checkout.validationRequired'));
      return;
    }

    if (!/^\d{6}$/.test(delivery.pincode.trim())) {
      setError(t('checkout.validationPincode'));
      return;
    }

    setError('');
    setSubmitting(true);

    placeOrder({
      buyerId: user?.id || 'guest-buyer',
      buyerName: buyerInfo.name.trim(),
      buyerEmail: buyerInfo.email.trim(),
      buyerPhone: buyerInfo.phone.trim(),
      items: activeSession.items,
      deliveryAddress: {
        name: delivery.name.trim() || buyerInfo.name.trim(),
        phone: delivery.phone.trim() || buyerInfo.phone.trim(),
        address: delivery.address.trim(),
        city: delivery.city.trim(),
        state: delivery.state.trim(),
        pincode: delivery.pincode.trim(),
      },
      purchaseType: isNegotiated ? 'negotiated' : 'direct',
      dealId: activeSession.dealId || null,
      sourceMode: activeSession.mode,
    })
      .then((created) => {
        if (created) {
          navigate(`/buyer/orders/${created.id}`, { replace: true });
        }
      })
      .finally(() => setSubmitting(false));
  };

  if (!activeSession) {
    return (
      <SmartShell title={t('checkout.title')} subtitle={t('checkout.subtitle')}>
        <div className="mx-auto max-w-4xl py-12">
          <EmptyState
            icon={ShoppingBag}
            title={t('checkout.emptyTitle')}
            description={t('checkout.emptyDesc')}
            actionLabel={t('cart.continueShopping')}
            actionTo="/marketplace"
          />
        </div>
      </SmartShell>
    );
  }

  return (
    <SmartShell title={t('checkout.title')} subtitle={t('checkout.subtitle')}>
      <form
        onSubmit={handlePlaceOrder}
        className="mx-auto max-w-6xl space-y-8 py-4 sm:py-6"
      >
        {/* Header */}
        <FadeUp className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E8E0D4] pb-6">
          <div>
            <Button
              to={activeSession.mode === 'cart' ? '/buyer/cart' : '/marketplace'}
              variant="ghost"
              size="sm"
              leftIcon={ArrowLeft}
              className="mb-2 -ml-3"
            >
              {activeSession.mode === 'cart'
                ? t('checkout.backToCart')
                : t('common.backToMarketplace')}
            </Button>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-display text-3xl font-medium tracking-[-0.025em] text-[#1E1A16] sm:text-4xl">
                {t('checkout.title')}
              </h1>
              <Badge
                tone={isNegotiated ? 'terracotta' : 'forest'}
                icon={isNegotiated ? Handshake : ShoppingBag}
              >
                {isNegotiated
                  ? t('checkout.negotiatedPurchase')
                  : t('checkout.directPurchase')}
              </Badge>
            </div>
            <p className="mt-1 text-sm text-[#52493F]">{t('checkout.subtitle')}</p>
          </div>
        </FadeUp>

        <div className="grid items-start gap-8 lg:grid-cols-12">
          {/* LEFT: Buyer Info + Delivery Info + Review */}
          <div className="space-y-6 lg:col-span-7">
            {/* Buyer Information */}
            <section className="rounded-[24px] border border-[#E8E0D4] bg-white p-6">
              <h2 className="inline-flex items-center gap-2 font-display text-2xl font-medium text-[#1E1A16]">
                <User className="h-5 w-5 text-[#B8502C]" aria-hidden="true" />
                {t('checkout.buyerInfo')}
              </h2>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <label className="block sm:col-span-2">
                  <span className="mb-1 block text-xs font-semibold text-[#1E1A16]">
                    {t('checkout.nameLabel')} *
                  </span>
                  <input
                    type="text"
                    required
                    value={buyerInfo.name}
                    onChange={(e) => setBuyerInfo({ ...buyerInfo, name: e.target.value })}
                    className="min-h-[44px] w-full rounded-xl border border-[#D7CCB9] bg-[#FAF7F2]/50 px-3.5 text-sm text-[#1E1A16] focus:border-[#B8502C] focus:bg-white focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="mb-1 block text-xs font-semibold text-[#1E1A16]">
                    {t('checkout.emailLabel')} *
                  </span>
                  <input
                    type="email"
                    required
                    value={buyerInfo.email}
                    onChange={(e) => setBuyerInfo({ ...buyerInfo, email: e.target.value })}
                    className="min-h-[44px] w-full rounded-xl border border-[#D7CCB9] bg-[#FAF7F2]/50 px-3.5 text-sm text-[#1E1A16] focus:border-[#B8502C] focus:bg-white focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="mb-1 block text-xs font-semibold text-[#1E1A16]">
                    {t('checkout.phoneLabel')} *
                  </span>
                  <input
                    type="tel"
                    required
                    value={buyerInfo.phone}
                    onChange={(e) => setBuyerInfo({ ...buyerInfo, phone: e.target.value })}
                    className="min-h-[44px] w-full rounded-xl border border-[#D7CCB9] bg-[#FAF7F2]/50 px-3.5 text-sm text-[#1E1A16] focus:border-[#B8502C] focus:bg-white focus:outline-none"
                  />
                </label>
              </div>
            </section>

            {/* Delivery Information */}
            <section className="rounded-[24px] border border-[#E8E0D4] bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="inline-flex items-center gap-2 font-display text-2xl font-medium text-[#1E1A16]">
                  <MapPin className="h-5 w-5 text-[#1F3B34]" aria-hidden="true" />
                  {t('checkout.deliveryInfo')}
                </h2>

                {savedAddresses?.length > 0 && (
                  <button
                    type="button"
                    onClick={() => applySavedAddress(savedAddresses[0])}
                    className="text-xs font-semibold text-[#1F3B34] hover:underline cursor-pointer"
                  >
                    {t('checkout.useSavedAddress')}
                  </button>
                )}
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <label className="block sm:col-span-2">
                  <span className="mb-1 block text-xs font-semibold text-[#1E1A16]">
                    {t('checkout.addressLabel')} *
                  </span>
                  <textarea
                    rows={2}
                    required
                    value={delivery.address}
                    onChange={(e) => setDelivery({ ...delivery, address: e.target.value })}
                    className="w-full rounded-xl border border-[#D7CCB9] bg-[#FAF7F2]/50 px-3.5 py-2.5 text-sm text-[#1E1A16] focus:border-[#B8502C] focus:bg-white focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="mb-1 block text-xs font-semibold text-[#1E1A16]">
                    {t('checkout.cityLabel')} *
                  </span>
                  <input
                    type="text"
                    required
                    value={delivery.city}
                    onChange={(e) => setDelivery({ ...delivery, city: e.target.value })}
                    className="min-h-[44px] w-full rounded-xl border border-[#D7CCB9] bg-[#FAF7F2]/50 px-3.5 text-sm text-[#1E1A16] focus:border-[#B8502C] focus:bg-white focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="mb-1 block text-xs font-semibold text-[#1E1A16]">
                    {t('checkout.stateLabel')} *
                  </span>
                  <input
                    type="text"
                    required
                    value={delivery.state}
                    onChange={(e) => setDelivery({ ...delivery, state: e.target.value })}
                    className="min-h-[44px] w-full rounded-xl border border-[#D7CCB9] bg-[#FAF7F2]/50 px-3.5 text-sm text-[#1E1A16] focus:border-[#B8502C] focus:bg-white focus:outline-none"
                  />
                </label>

                <label className="block sm:col-span-2">
                  <span className="mb-1 block text-xs font-semibold text-[#1E1A16]">
                    {t('checkout.pincodeLabel')} *
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    placeholder="400050"
                    value={delivery.pincode}
                    onChange={(e) => setDelivery({ ...delivery, pincode: e.target.value })}
                    className="min-h-[44px] w-full rounded-xl border border-[#D7CCB9] bg-[#FAF7F2]/50 px-3.5 text-sm text-[#1E1A16] focus:border-[#B8502C] focus:bg-white focus:outline-none"
                  />
                </label>
              </div>
            </section>

            {/* Final Order Review */}
            <section className="rounded-[24px] border border-[#E5D8C5] bg-[#FAF7F2] p-6">
              <h2 className="font-display text-xl font-medium text-[#1E1A16]">
                {t('checkout.orderReview')}
              </h2>
              <p className="mt-1 text-xs text-[#52493F]">{t('checkout.reviewNote')}</p>

              <div className="mt-4 grid gap-4 text-xs sm:grid-cols-2">
                <div className="rounded-xl border border-[#EAE0D0] bg-white p-3.5">
                  <p className="font-semibold text-[#1E1A16]">{t('checkout.buyerInfo')}</p>
                  <p className="mt-1 text-[#52493F]">{buyerInfo.name || '—'}</p>
                  <p className="text-[#7A6F62]">{buyerInfo.email || '—'}</p>
                  <p className="text-[#7A6F62]">{buyerInfo.phone || '—'}</p>
                </div>
                <div className="rounded-xl border border-[#EAE0D0] bg-white p-3.5">
                  <p className="font-semibold text-[#1E1A16]">{t('checkout.deliveryInfo')}</p>
                  <p className="mt-1 text-[#52493F]">{delivery.address || '—'}</p>
                  <p className="text-[#7A6F62]">
                    {[delivery.city, delivery.state, delivery.pincode].filter(Boolean).join(', ') || '—'}
                  </p>
                </div>
              </div>
            </section>
          </div>

          {/* RIGHT: Order Summary Sticky Card */}
          <aside className="rounded-[24px] border border-[#E5D8C5] bg-white p-6 shadow-[0_14px_38px_-22px_rgba(30,26,22,0.14)] lg:col-span-5 lg:sticky lg:top-[96px]">
            <h2 className="font-display text-2xl font-medium text-[#1E1A16]">
              {t('checkout.orderSummary')}
            </h2>

            <div className="mt-5 divide-y divide-[#F2ECE1]">
              {items.map((item) => (
                <div key={`${item.productId}-${item.unitPrice}`} className="flex gap-3.5 py-3.5">
                  {item.productImage && (
                    <ProductImage
                      image={item.productImage}
                      alt={item.productName}
                      className="h-16 w-16 shrink-0 rounded-xl bg-[#F2ECE1] object-cover"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/marketplace/product/${item.productId}`}
                      className="line-clamp-1 font-display text-base font-medium text-[#1E1A16] hover:text-[#963E1F]"
                    >
                      {item.productName}
                    </Link>
                    <p className="text-[11px] text-[#7A6F62]">{item.artisanName}</p>
                    <div className="mt-1 flex flex-wrap items-center justify-between gap-1 text-xs">
                      <span className="text-[#52493F]">
                        {t('checkout.qtyShort')}: <strong>{item.quantity}</strong> × {formatINR(item.unitPrice)}
                      </span>
                      <span className="font-semibold text-[#1E1A16]">
                        {formatINR(item.subtotal || item.quantity * item.unitPrice)}
                      </span>
                    </div>
                    {isNegotiated && item.listedPrice && item.listedPrice !== item.unitPrice && (
                      <p className="mt-0.5 text-[10.5px] font-semibold text-[#1F3B34]">
                        {t('checkout.listedVsAgreed', {
                          listed: formatINR(item.listedPrice),
                          agreed: formatINR(item.unitPrice),
                        })}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <dl className="mt-4 space-y-2 border-t border-[#EFE8DC] pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-[#52493F]">{t('checkout.subtotalLabel')}</dt>
                <dd className="font-semibold text-[#1E1A16]">{formatINR(subtotal)}</dd>
              </div>
              <div className="flex items-baseline justify-between pt-2">
                <dt className="font-semibold text-[#1E1A16]">{t('checkout.totalLabel')}</dt>
                <dd className="font-display text-3xl font-medium tracking-[-0.02em] text-[#1E1A16]">
                  {formatINR(subtotal)}
                </dd>
              </div>
            </dl>

            {error && (
              <p
                role="alert"
                className="mt-4 rounded-xl border border-[#EBCAB9] bg-[#FCF4F0] px-3.5 py-2.5 text-xs font-semibold text-[#963E1F]"
              >
                {error}
              </p>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={submitting}
              leftIcon={CheckCircle2}
              className="mt-5 w-full shadow-[0_12px_28px_-10px_rgba(184,80,44,0.5)]"
            >
              {submitting ? t('checkout.placingOrder') : t('checkout.placeOrder')}
            </Button>

            <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[11px] text-[#7A6F62]">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#1F3B34]" aria-hidden="true" />
              <span>{t('checkout.demoPaymentNote')}</span>
            </p>
          </aside>
        </div>
      </form>
    </SmartShell>
  );
}
