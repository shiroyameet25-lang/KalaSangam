import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  Handshake,
  Minus,
  Package,
  Plus,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { MakeOfferModal } from '../deals/MakeOfferModal';
import { useAuth } from '../../context/AuthContext';
import { useDeals } from '../../context/DealsContext';
import { useCommerce } from '../../context/CommerceContext';
import { useLanguage } from '../../hooks/useLanguage';
import {
  formatTierRange,
  getApplicableTier,
  getEffectiveDefaultQuantity,
} from '../../services/productService';
import { formatINR } from '../../utils/formatters';
import { cn } from '../../utils/cn';

/**
 * Complete B2B Product Purchase Panel for Product Details:
 * - Listed Price, Unit, MOQ, Live Stock & Low-stock / Out-of-stock states
 * - Interactive Quantity Selector ([-] qty [+]) with MOQ & stock validation
 * - Automatic Bulk Pricing Tier detection + per-piece savings
 * - Action hierarchy: Buy Now (Primary) → Add to Cart (Secondary) → Make an Offer (Negotiation)
 */
export function ProductPurchasePanel({
  product,
  isOwnProduct = false,
  onStateChange,
}) {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { isAuthenticated, isBuyer, user, openRoleModal } = useAuth();
  const { createOffer } = useDeals();
  const {
    stockMap,
    addToCart,
    startBuyNow,
    notifyList,
    subscribeNotifyMe,
  } = useCommerce();

  const [quantity, setQuantity] = useState(() =>
    getEffectiveDefaultQuantity(product, stockMap)
  );
  const [rawInput, setRawInput] = useState(() =>
    String(getEffectiveDefaultQuantity(product, stockMap))
  );
  const [qtyError, setQtyError] = useState('');
  const [offerOpen, setOfferOpen] = useState(false);
  const [purchaseMode, setPurchaseMode] = useState('direct'); // 'direct' | 'bulk'
  const [bulkQty, setBulkQty] = useState(() =>
    Math.max(25, getEffectiveDefaultQuantity(product, stockMap))
  );
  const [bulkTargetPrice, setBulkTargetPrice] = useState(() =>
    Math.max(50, Math.round(((product?.price || 1000) * 0.88) / 10) * 10)
  );
  const [bulkDelivery, setBulkDelivery] = useState('');
  const [bulkMessage, setBulkMessage] = useState('');
  const [bulkFeedback, setBulkFeedback] = useState('');

  // Reset quantity whenever product switches
  useEffect(() => {
    const def = getEffectiveDefaultQuantity(product, stockMap);
    setQuantity(def);
    setRawInput(String(def));
    setQtyError('');
    setPurchaseMode('direct');
    setBulkQty(Math.max(25, def));
    setBulkTargetPrice(Math.max(50, Math.round(((product?.price || 1000) * 0.88) / 10) * 10));
    setBulkDelivery('');
    setBulkMessage('');
    setBulkFeedback('');
  }, [product?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const pricing = getApplicableTier(product, quantity, stockMap);
  const isNotified = notifyList.includes(product?.id);

  // Keep parent mobile sticky CTA in sync
  useEffect(() => {
    onStateChange?.({
      quantity,
      unitPrice: pricing.unitPrice,
      isOutOfStock: pricing.isOutOfStock,
      moq: pricing.moq,
      availableStock: pricing.availableStock,
    });
  }, [
    quantity,
    pricing.unitPrice,
    pricing.isOutOfStock,
    pricing.moq,
    pricing.availableStock,
    onStateChange,
  ]);

  const applyQuantity = (nextVal) => {
    if (pricing.isOutOfStock) return;
    const num = Number(nextVal);
    if (!Number.isFinite(num)) {
      setRawInput(String(nextVal));
      return;
    }
    const rounded = Math.round(num);
    if (rounded < pricing.moq) {
      setQuantity(pricing.moq);
      setRawInput(String(pricing.moq));
      setQtyError(t('product.minOrderError', { moq: pricing.moq }));
      return;
    }
    if (rounded > pricing.availableStock) {
      setQuantity(pricing.availableStock);
      setRawInput(String(pricing.availableStock));
      setQtyError(t('product.maxStockError', { stock: pricing.availableStock }));
      return;
    }
    setQuantity(rounded);
    setRawInput(String(rounded));
    setQtyError('');
  };

  const handleInputChange = (e) => {
    const val = e.target.value;
    setRawInput(val);
    if (val === '') {
      setQtyError('');
      return;
    }
    const num = Math.round(Number(val));
    if (!Number.isFinite(num)) return;
    if (num < pricing.moq) {
      setQtyError(t('product.minOrderError', { moq: pricing.moq }));
      setQuantity(num > 0 ? num : pricing.moq);
    } else if (num > pricing.availableStock) {
      setQtyError(t('product.maxStockError', { stock: pricing.availableStock }));
      setQuantity(pricing.availableStock);
    } else {
      setQtyError('');
      setQuantity(num);
    }
  };

  const handleInputBlur = () => {
    applyQuantity(rawInput === '' ? pricing.moq : Number(rawInput));
  };

  const validateForPurchase = () => {
    if (pricing.isOutOfStock) return false;
    const num = Math.round(Number(rawInput) || quantity);
    if (num < pricing.moq) {
      setQtyError(t('product.minOrderError', { moq: pricing.moq }));
      return false;
    }
    if (num > pricing.availableStock) {
      setQtyError(t('product.maxStockError', { stock: pricing.availableStock }));
      return false;
    }
    setQtyError('');
    return true;
  };

  const handleBuyNow = () => {
    if (!validateForPurchase()) return;
    const draft = startBuyNow(product, quantity);
    if (!draft) return;
    navigate(isAuthenticated ? '/buyer/checkout' : '/login/buyer');
  };

  const handleAddToCart = () => {
    if (!validateForPurchase()) return;
    addToCart(product, quantity);
  };

  const handleMakeOffer = () => {
    if (!isAuthenticated) {
      openRoleModal();
      return;
    }
    setOfferOpen(true);
  };

  const handleOfferSubmit = ({ quantity: q, unitPrice: p, message }) => {
    createOffer({ product, buyer: user, quantity: q, unitPrice: p, message });
    if (isBuyer) navigate('/my-deals');
  };

  const handleBulkQuoteSubmit = (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      openRoleModal();
      return;
    }
    const q = Math.max(pricing.moq, Math.round(Number(bulkQty) || pricing.moq));
    const target = Math.max(10, Math.round(Number(bulkTargetPrice) || pricing.listedPrice));
    const note = [
      bulkDelivery.trim() ? `Delivery: ${bulkDelivery.trim()}` : '',
      bulkMessage.trim(),
    ]
      .filter(Boolean)
      .join(' · ') || `Bulk quote request for ${q} pieces.`;
    createOffer({ product, buyer: user, quantity: q, unitPrice: target, message: note });
    setBulkFeedback(`Offer submitted as Pending — ${q} × ${formatINR(target)}. Marketplace price stays ${formatINR(pricing.listedPrice)}.`);
    if (isBuyer) {
      setTimeout(() => navigate('/my-deals'), 700);
    }
  };

  return (
    <section
      aria-labelledby="purchase-panel-heading"
      className="space-y-5 rounded-[24px] border border-[#E5D8C5] bg-gradient-to-br from-[#FFFFFF] via-[#FAF6EE] to-[#F4ECE0] p-5 shadow-[0_2px_12px_-2px_rgba(30,26,22,0.04)] sm:p-6"
    >
      {/* 1. Pricing & Inventory Header */}
      <div className="space-y-2 border-b border-[#EAE0D0] pb-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#B8502C]">
              {t('product.listedPrice')}
            </p>
            <div className="mt-1 flex flex-wrap items-baseline gap-2">
              <span
                id="purchase-panel-heading"
                className="font-display text-3xl font-medium tracking-[-0.025em] text-[#1E1A16] sm:text-[36px]"
              >
                {formatINR(pricing.listedPrice)}
              </span>
              <span className="text-sm font-medium text-[#7A6F62]">
                / {pricing.unitLabel}
              </span>
            </div>
            {pricing.hasBulkPricing && (
              <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1F3B34]">
                <Sparkles className="h-3.5 w-3.5 text-[#B88B4A]" aria-hidden="true" />
                {t('product.bulkPricingAvailable')}
              </p>
            )}
          </div>

          {pricing.isOutOfStock ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FCF4F0] px-3 py-1 text-xs font-semibold text-[#963E1F] ring-1 ring-[#EBCAB9]">
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              {t('product.outOfStock')}
            </span>
          ) : pricing.isLowStock ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4EBD9] px-3 py-1 text-xs font-semibold text-[#7D5B26]">
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              {t('product.onlyLeft', { count: pricing.availableStock })}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E2ECE8] px-3 py-1 text-xs font-semibold text-[#1F3B34]">
              <Package className="h-3.5 w-3.5" aria-hidden="true" />
              {pricing.availableStock} {t('common.pieces')}
            </span>
          )}
        </div>

        {/* Clean Key Specs */}
        <div className="mt-3 grid grid-cols-2 gap-3 pt-1 text-xs">
          <div className="rounded-xl border border-[#EFE7DB] bg-white px-3.5 py-2.5">
            <p className="text-[#7A6F62]">{t('product.moqFull')}</p>
            <p className="mt-0.5 text-sm font-semibold text-[#1E1A16]">
              {pricing.moq} {t('common.pieces')}
            </p>
          </div>
          <div className="rounded-xl border border-[#EFE7DB] bg-white px-3.5 py-2.5">
            <p className="text-[#7A6F62]">{t('product.availableStock')}</p>
            <p
              className={cn(
                'mt-0.5 text-sm font-semibold',
                pricing.isOutOfStock ? 'text-[#963E1F]' : 'text-[#1E1A16]'
              )}
            >
              {pricing.isOutOfStock
                ? t('product.outOfStock')
                : `${pricing.availableStock} ${t('common.pieces')}`}
            </p>
          </div>
        </div>
      </div>

      {/* 2. Data-Driven Bulk Pricing Tiers (when configured) */}
      {pricing.hasBulkPricing && (
        <div className="overflow-hidden rounded-2xl border border-[#EAE0D0] bg-white">
          <div className="border-b border-[#F2ECE1] bg-[#FAF7F2] px-4 py-2 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#7A6F62]">
            {t('product.bulkPricingTitle')}
          </div>
          <div className="grid grid-cols-3 divide-x divide-[#F2ECE1]">
            {pricing.bulkPricing.map((tier, idx) => {
              const active = !pricing.isOutOfStock && pricing.tierIndex === idx;
              const save = Math.max(0, pricing.listedPrice - tier.price);
              return (
                <button
                  key={tier.minQuantity}
                  type="button"
                  disabled={pricing.isOutOfStock || tier.minQuantity > pricing.availableStock}
                  onClick={() => applyQuantity(Math.max(pricing.moq, tier.minQuantity))}
                  className={cn(
                    'flex flex-col items-center px-2 py-3 text-center transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-45',
                    active ? 'bg-[#F2F7F4] ring-1 ring-inset ring-[#1F3B34]/25' : 'hover:bg-[#FAF7F2]'
                  )}
                >
                  <span className="text-[10.5px] font-semibold text-[#7A6F62]">
                    {formatTierRange(pricing.bulkPricing, idx)} {t('common.pcs')}
                  </span>
                  <span
                    className={cn(
                      'mt-0.5 text-sm font-semibold sm:text-base',
                      active ? 'text-[#1F3B34]' : 'text-[#1E1A16]'
                    )}
                  >
                    {formatINR(tier.price)}
                  </span>
                  <span className="mt-0.5 text-[10px] font-medium text-[#963E1F]">
                    {save > 0
                      ? t('product.saveTag', { amount: formatINR(save) })
                      : t('product.standardTier')}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. Purchase Mode Tabs (Direct Purchase vs Bulk / Business Order) */}
      {!isOwnProduct && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-1.5 rounded-full border border-[#E2D8C7] bg-white p-1">
            <button
              type="button"
              onClick={() => setPurchaseMode('direct')}
              className={cn(
                'min-h-[38px] rounded-full px-3 text-xs font-semibold transition cursor-pointer',
                purchaseMode === 'direct'
                  ? 'bg-[#1E1A16] text-white shadow-sm'
                  : 'text-[#52493F] hover:text-[#1E1A16]'
              )}
            >
              Direct Purchase
            </button>
            <button
              type="button"
              onClick={() => setPurchaseMode('bulk')}
              className={cn(
                'min-h-[38px] rounded-full px-3 text-xs font-semibold transition cursor-pointer',
                purchaseMode === 'bulk'
                  ? 'bg-[#1F3B34] text-white shadow-sm'
                  : 'text-[#52493F] hover:text-[#1F3B34]'
              )}
            >
              Bulk / Business Order
            </button>
          </div>

          {purchaseMode === 'bulk' ? (
            <form onSubmit={handleBulkQuoteSubmit} className="space-y-3.5 rounded-2xl border border-[#DCE6E1] bg-white p-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-xs">
                  <span className="mb-1 block font-semibold text-[#1E1A16]">
                    Required Quantity
                  </span>
                  <input
                    type="number"
                    min={pricing.moq}
                    value={bulkQty}
                    onChange={(e) => setBulkQty(e.target.value)}
                    className="min-h-[40px] w-full rounded-xl border border-[#D7CCB9] px-3 text-sm font-semibold text-[#1E1A16] focus:border-[#1F3B34] focus:outline-none"
                  />
                </label>
                <label className="block text-xs">
                  <span className="mb-1 block font-semibold text-[#1E1A16]">
                    Target Price / {pricing.unitLabel} (₹)
                  </span>
                  <input
                    type="number"
                    min={10}
                    value={bulkTargetPrice}
                    onChange={(e) => setBulkTargetPrice(e.target.value)}
                    className="min-h-[40px] w-full rounded-xl border border-[#D7CCB9] px-3 text-sm font-semibold text-[#1E1A16] focus:border-[#1F3B34] focus:outline-none"
                  />
                </label>
              </div>

              <label className="block text-xs">
                <span className="mb-1 block font-semibold text-[#1E1A16]">
                  Delivery Requirement (Optional)
                </span>
                <input
                  type="text"
                  value={bulkDelivery}
                  onChange={(e) => setBulkDelivery(e.target.value)}
                  placeholder="e.g. Mumbai warehouse within 3 weeks"
                  className="min-h-[40px] w-full rounded-xl border border-[#D7CCB9] px-3 text-xs text-[#1E1A16] focus:border-[#1F3B34] focus:outline-none"
                />
              </label>

              <label className="block text-xs">
                <span className="mb-1 block font-semibold text-[#1E1A16]">
                  Message for Artisan (Optional)
                </span>
                <textarea
                  rows={2}
                  value={bulkMessage}
                  onChange={(e) => setBulkMessage(e.target.value)}
                  placeholder="Share packaging, color, or repeat-order details..."
                  className="w-full rounded-xl border border-[#D7CCB9] px-3 py-2 text-xs text-[#1E1A16] focus:border-[#1F3B34] focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#FBF8F3] p-3 text-[11.5px]">
                <span className="text-[#7A6F62]">Listed Price: <strong className="text-[#1E1A16]">{formatINR(pricing.listedPrice)}</strong></span>
                <span className="text-[#7A6F62]">MOQ: <strong className="text-[#1E1A16]">{pricing.moq}</strong></span>
                <span className="text-[#7A6F62]">Requested Qty: <strong className="text-[#1E1A16]">{Math.max(pricing.moq, Number(bulkQty) || 0)}</strong></span>
                <span className="text-[#7A6F62]">Est. Total: <strong className="text-[#1F3B34]">{formatINR(Math.max(pricing.moq, Number(bulkQty) || 0) * Math.max(0, Number(bulkTargetPrice) || 0))}</strong></span>
              </div>

              {bulkFeedback && (
                <p className="rounded-xl border border-[#C5D8D0] bg-[#E2ECE8] px-3 py-2 text-xs font-semibold text-[#1F3B34]">
                  {bulkFeedback}
                </p>
              )}

              <div className="grid gap-2 sm:grid-cols-2">
                <Button type="submit" variant="primary" size="md" leftIcon={Handshake} className="w-full">
                  Request Bulk Quote
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  onClick={handleMakeOffer}
                  className="w-full"
                >
                  {t('product.makeOffer')}
                </Button>
              </div>
              <p className="text-center text-[10.5px] text-[#7A6F62]">
                Choose quantity → Make an offer → Artisan responds → Confirm deal
              </p>
              <p className="text-center text-[10.5px] text-[#7A6F62]">
                Negotiations never change the listed marketplace price ({formatINR(pricing.listedPrice)}).
              </p>
            </form>
          ) : pricing.isOutOfStock ? (
            <div className="space-y-3 rounded-2xl border border-[#EBCAB9] bg-[#FCF4F0] p-4 text-center">
              <p className="font-display text-xl font-medium text-[#963E1F]">
                {t('product.outOfStock')}
              </p>
              <p className="text-xs leading-relaxed text-[#52493F]">
                {t('product.outOfStockHint')}
              </p>
              <div className="flex flex-col gap-2 pt-1 sm:flex-row">
                <Button type="button" variant="primary" size="lg" disabled className="flex-1">
                  {t('product.buyNow')}
                </Button>
                <Button type="button" variant="outline" size="lg" disabled className="flex-1">
                  {t('product.addToCart')}
                </Button>
              </div>
              <Button
                type="button"
                variant="secondary"
                size="md"
                leftIcon={isNotified ? CheckCircle2 : Bell}
                onClick={() => subscribeNotifyMe(product.id, user?.email)}
                className="w-full"
              >
                {isNotified ? t('product.notifySubscribed') : t('product.notifyMe')}
              </Button>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="block text-xs font-semibold text-[#1E1A16]">
                    {t('product.quantity')}
                  </span>
                  <span className="text-[11px] text-[#7A6F62]">
                    {t('product.minOrderNote', { moq: pricing.moq })}
                  </span>
                </div>

                {/* Touch-friendly [-] qty [+] stepper */}
                <div className="inline-flex items-center overflow-hidden rounded-full border border-[#D7CCB9] bg-white shadow-sm">
                  <button
                    type="button"
                    aria-label={t('product.decreaseQty')}
                    onClick={() => applyQuantity(quantity - 1)}
                    className="flex h-11 w-11 items-center justify-center text-[#1E1A16] transition hover:bg-[#FAF7F2] active:bg-[#F2ECE1] cursor-pointer"
                  >
                    <Minus className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <input
                    type="number"
                    aria-label={t('product.quantity')}
                    value={rawInput}
                    onChange={handleInputChange}
                    onBlur={handleInputBlur}
                    className="h-11 w-16 border-x border-[#EFE8DC] bg-transparent text-center text-base font-semibold text-[#1E1A16] focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                  />
                  <button
                    type="button"
                    aria-label={t('product.increaseQty')}
                    onClick={() => applyQuantity(quantity + 1)}
                    className="flex h-11 w-11 items-center justify-center text-[#1E1A16] transition hover:bg-[#FAF7F2] active:bg-[#F2ECE1] cursor-pointer"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {qtyError && (
                <p
                  role="alert"
                  className="rounded-xl border border-[#EBCAB9] bg-[#FCF4F0] px-3.5 py-2 text-xs font-semibold text-[#963E1F]"
                >
                  {qtyError}
                </p>
              )}

              {/* Bulk Applied Savings Callout */}
              {pricing.isBulkApplied && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#C5D8D0] bg-[#E2ECE8]/75 px-4 py-2.5 text-xs text-[#1F3B34]">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {t('product.bulkPriceApplied')} · {formatINR(pricing.unitPrice)} / {pricing.unitLabel}
                  </span>
                  <span className="font-semibold text-[#1F3B34]">
                    {t('product.youSavePerPiece', { amount: formatINR(pricing.savingsPerUnit) })}
                  </span>
                </div>
              )}

              {/* Dynamic Subtotal Box */}
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#DFD5C5] bg-white px-4 py-3.5">
                <div className="text-xs text-[#52493F]">
                  <p className="font-medium">
                    {quantity} × {formatINR(pricing.unitPrice)}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#7A6F62]">
                    {t('product.finalOrderPriceNote')}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#7A6F62]">
                    {t('product.subtotal')}
                  </p>
                  <p className="font-display text-2xl font-medium leading-tight tracking-[-0.02em] text-[#1E1A16]">
                    {formatINR(quantity * pricing.unitPrice)}
                  </p>
                </div>
              </div>

              {/* Action Hierarchy: 1. Buy Now → 2. Add to Cart → 3. Make an Offer */}
              <div className="space-y-2.5 pt-1">
                <Button
                  type="button"
                  variant="primary"
                  size="lg"
                  leftIcon={ShoppingBag}
                  onClick={handleBuyNow}
                  className="w-full shadow-[0_12px_28px_-10px_rgba(184,80,44,0.5)]"
                >
                  {t('product.buyNow')}
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  leftIcon={ShoppingCart}
                  onClick={handleAddToCart}
                  className="w-full border-[#1E1A16]/25 bg-white text-[#1E1A16] hover:border-[#1E1A16] hover:bg-[#FAF7F2]"
                >
                  {t('product.addToCart')}
                </Button>

                <div className="pt-1 text-center">
                  <button
                    type="button"
                    onClick={handleMakeOffer}
                    className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full px-4 text-xs font-semibold text-[#1F3B34] underline-offset-4 transition hover:bg-[#F2F7F4] hover:underline cursor-pointer"
                  >
                    <Handshake className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t('product.makeOffer')}</span>
                  </button>
                  <p className="mt-0.5 text-[11px] text-[#7A6F62]">
                    {t('product.negotiateHint')}
                  </p>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      <MakeOfferModal
        open={offerOpen}
        onClose={() => setOfferOpen(false)}
        mode="offer"
        productName={product.name}
        listedPrice={pricing.listedPrice}
        moq={pricing.moq}
        stock={Math.max(pricing.availableStock, pricing.moq)}
        initialQuantity={Math.max(pricing.moq, quantity || pricing.moq)}
        initialPrice={Math.round((pricing.listedPrice * 0.86) / 10) * 10}
        onSubmit={handleOfferSubmit}
      />
    </section>
  );
}
