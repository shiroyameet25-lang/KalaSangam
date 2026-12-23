import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Handshake, Package, ShoppingCart } from 'lucide-react';
import { Button } from '../ui/Button';
import { MakeOfferModal } from '../deals/MakeOfferModal';
import { useAuth } from '../../context/AuthContext';
import { useDeals } from '../../context/DealsContext';
import { getB2BDetails } from '../../data/b2bCatalog';
import { formatINR } from '../../utils/formatters';
import { useLanguage } from '../../hooks/useLanguage';

/**
 * Prominent B2B requirement calculator & negotiation panel displayed on Product Details.
 * Supports BOTH:
 * - Negotiated B2B Purchase (Make an Offer with target quantity & expected price)
 * - Direct Purchase at listed price (Add to Cart)
 */
export function B2BRequirementPanel({ product, isOwnProduct = false }) {
  const { t } = useLanguage();
  const { isAuthenticated, isBuyer, user, openRoleModal } = useAuth();
  const { createOffer, addToCart } = useDeals();

  const b2b = getB2BDetails(product);
  const [quantity, setQuantity] = useState(String(Math.min(b2b.stock, Math.max(b2b.moq, 100))));
  const [expectedPrice, setExpectedPrice] = useState(
    String(Math.round((product.price * 0.85) / 10) * 10)
  );
  const [error, setError] = useState('');
  const [offerModalOpen, setOfferModalOpen] = useState(false);
  const [sentDeal, setSentDeal] = useState(null);
  const [cartNotice, setCartNotice] = useState('');

  const numQty = Number(quantity);
  const numPrice = Number(expectedPrice);
  const dealTotal = numQty > 0 && numPrice > 0 ? numQty * numPrice : 0;

  const validate = () => {
    if (!Number.isFinite(numQty) || numQty <= 0) {
      setError(t('deals.errQtyGt0'));
      return false;
    }
    if (numQty < b2b.moq) {
      setError(t('deals.errMinMoq', { moq: b2b.moq }));
      return false;
    }
    if (numQty > b2b.stock) {
      setError(t('deals.errMaxStock', { stock: b2b.stock }));
      return false;
    }
    if (!Number.isFinite(numPrice) || numPrice <= 0) {
      setError(t('deals.errValidPrice'));
      return false;
    }
    setError('');
    return true;
  };

  const handleMakeOfferClick = () => {
    if (!isAuthenticated) {
      openRoleModal();
      return;
    }
    if (!validate()) return;
    setOfferModalOpen(true);
  };

  const handleSendOffer = ({ quantity: q, unitPrice: p, message }) => {
    const deal = createOffer({
      product,
      buyer: user,
      quantity: q,
      unitPrice: p,
      message,
    });
    setSentDeal(deal);
  };

  const handleAddToCart = () => {
    const q = Math.max(1, Number(quantity) || 1);
    addToCart(product, q);
    setCartNotice(`Added ${q} × ${product.name} to cart at listed price (${formatINR(product.price)}/pc).`);
    setTimeout(() => setCartNotice(''), 3500);
  };

  return (
    <section
      aria-labelledby="b2b-requirement-heading"
      className="space-y-5 rounded-[24px] border border-[#E5D8C5] bg-gradient-to-br from-[#FFFFFF] via-[#FAF6EE] to-[#F4ECE0] p-5 sm:p-6"
    >
      {/* Listed Price & B2B Specs */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EAE0D0] pb-4">
        <div>
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#B8502C]">
            {t('marketplace.bulkOrderingEyebrow')}
          </p>
          <p className="mt-1 font-display text-3xl font-medium text-[#1E1A16]">
            {formatINR(product.price)}{' '}
            <span className="text-sm font-normal text-[#7A6F62]">/ {b2b.unitLabel} ({t('marketplace.listedPrice')})</span>
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E2ECE8] px-3 py-1 text-xs font-semibold text-[#1F3B34]">
          <Package className="h-3.5 w-3.5" aria-hidden="true" />
          {t('marketplace.bulkAvailable')}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 text-xs">
        <div className="rounded-xl border border-[#EFE7DB] bg-white px-3.5 py-2.5">
          <p className="text-[#7A6F62]">{t('marketplace.minOrderFull')}</p>
          <p className="mt-0.5 text-sm font-semibold text-[#1E1A16]">{b2b.moq} {t('common.pieces')}</p>
        </div>
        <div className="rounded-xl border border-[#EFE7DB] bg-white px-3.5 py-2.5">
          <p className="text-[#7A6F62]">{t('marketplace.availableStock')}</p>
          <p className="mt-0.5 text-sm font-semibold text-[#1E1A16]">{b2b.stock} {t('common.pieces')}</p>
        </div>
      </div>

      {/* Optional Bulk Pricing Table */}
      <div className="overflow-hidden rounded-2xl border border-[#EAE0D0] bg-white">
        <div className="border-b border-[#F2ECE1] bg-[#FAF7F2] px-4 py-2 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#7A6F62]">
          {t('marketplace.bulkPricingGuide')}
        </div>
        <div className="divide-y divide-[#F2ECE1] text-xs">
          {b2b.bulkPricing.map((tier) => (
            <div key={tier.range} className="flex items-center justify-between px-4 py-2">
              <span className="font-medium text-[#52493F]">{tier.range}</span>
              <span className="font-semibold text-[#1E1A16]">{formatINR(tier.price)} {t('common.perPiece')}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Requirement Inputs */}
      {!isOwnProduct && (
        <div className="space-y-4 border-t border-[#EAE0D0] pt-4">
          <div>
            <h3 id="b2b-requirement-heading" className="font-display text-xl font-medium text-[#1E1A16]">
              {t('deals.whatDoYouNeed')}
            </h3>
            <p className="mt-0.5 text-xs text-[#52493F]">
              {t('deals.offerHint')}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[#1E1A16]">
                {t('deals.quantityRequired')}
              </span>
              <input
                type="number"
                min={b2b.moq}
                max={b2b.stock}
                value={quantity}
                onChange={(e) => {
                  setQuantity(e.target.value);
                  setError('');
                }}
                className="min-h-[44px] w-full rounded-xl border border-[#D7CCB9] bg-white px-3.5 text-sm font-semibold text-[#1E1A16] focus:border-[#B8502C] focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[#1E1A16]">
                {t('deals.yourExpectedPriceUnit')}
              </span>
              <input
                type="number"
                min="1"
                value={expectedPrice}
                onChange={(e) => {
                  setExpectedPrice(e.target.value);
                  setError('');
                }}
                className="min-h-[44px] w-full rounded-xl border border-[#D7CCB9] bg-white px-3.5 text-sm font-semibold text-[#1E1A16] focus:border-[#B8502C] focus:outline-none"
              />
            </label>
          </div>

          {/* Live Expected Deal Value */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#C9DBD3] bg-[#F2F7F4] px-4 py-3">
            <div className="text-xs text-[#1F3B34]">
              <p className="font-semibold">{t('deals.expectedDealValue')}</p>
              <p className="text-[11px] opacity-85">
                {numQty > 0 ? numQty : 0} {t('common.pieces')} × {formatINR(numPrice > 0 ? numPrice : 0)}
              </p>
            </div>
            <p className="font-display text-2xl font-medium text-[#1E1A16]">
              {formatINR(dealTotal)}
            </p>
          </div>

          {error && (
            <p role="alert" className="rounded-xl bg-[#FCF4F0] px-3.5 py-2 text-xs font-semibold text-[#963E1F]">
              {error}
            </p>
          )}

          {sentDeal && (
            <div
              role="status"
              className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#C5D8D0] bg-[#E2ECE8] p-3.5 text-xs text-[#1F3B34]"
            >
              <div className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-semibold">{t('deals.offerSent')} ({t(`deals.status.${sentDeal.status}`, {}, sentDeal.status)})</p>
                  <p>
                    {sentDeal.quantity} {t('common.pcs')} × {formatINR(sentDeal.currentOffer.unitPrice)} ={' '}
                    <strong>{formatINR(sentDeal.currentOffer.total)}</strong>
                  </p>
                </div>
              </div>
              {isBuyer && (
                <Link to="/my-deals" className="font-semibold underline">
                  {t('nav.myDeals')} →
                </Link>
              )}
            </div>
          )}

          {cartNotice && (
            <p role="status" className="rounded-xl bg-[#F2F7F4] px-3 py-2 text-xs font-semibold text-[#1F3B34]">
              {cartNotice}
            </p>
          )}

          <div className="flex flex-col gap-2.5 sm:flex-row">
            <Button
              type="button"
              variant="primary"
              size="lg"
              leftIcon={Handshake}
              onClick={handleMakeOfferClick}
              className="flex-1"
            >
              {t('marketplace.makeOffer')}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="lg"
              leftIcon={ShoppingCart}
              onClick={handleAddToCart}
              className="flex-1 bg-white"
            >
              {t('marketplace.addToCart')}
            </Button>
          </div>
          <p className="text-[11px] text-[#7A6F62]">
            {t('marketplace.neverChangesPrice', { price: formatINR(product.price) })}
          </p>
        </div>
      )}

      <MakeOfferModal
        open={offerModalOpen}
        onClose={() => setOfferModalOpen(false)}
        mode="offer"
        productName={product.name}
        listedPrice={product.price}
        moq={b2b.moq}
        stock={b2b.stock}
        initialQuantity={numQty || b2b.moq}
        initialPrice={numPrice || product.price}
        onSubmit={handleSendOffer}
      />
    </section>
  );
}
