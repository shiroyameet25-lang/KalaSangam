import { useEffect, useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { formatINR } from '../../utils/formatters';
import { useLanguage } from '../../hooks/useLanguage';

/**
 * Reusable Offer & Counter Offer modal with live validation & total calculation.
 */
export function MakeOfferModal({
  open,
  onClose,
  mode = 'offer', // 'offer' | 'counter'
  productName,
  listedPrice = 850,
  moq = 20,
  stock = 250,
  initialQuantity,
  initialPrice,
  onSubmit,
}) {
  const { t } = useLanguage();
  const [quantity, setQuantity] = useState('');
  const [unitPrice, setUnitPrice] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setQuantity(String(initialQuantity || Math.max(moq, 100 <= stock ? 100 : moq)));
    setUnitPrice(String(initialPrice || Math.round((listedPrice * 0.85) / 10) * 10));
    setMessage('');
    setError('');
  }, [open, initialQuantity, initialPrice, listedPrice, moq, stock]);

  const numQty = Number(quantity);
  const numPrice = Number(unitPrice);
  const total = numQty > 0 && numPrice > 0 ? numQty * numPrice : 0;

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!Number.isFinite(numQty) || numQty <= 0) {
      setError(t('deals.errQtyGt0'));
      return;
    }
    if (numQty < moq) {
      setError(t('deals.errMinMoq', { moq }));
      return;
    }
    if (numQty > stock) {
      setError(t('deals.errMaxStock', { stock }));
      return;
    }
    if (!Number.isFinite(numPrice) || numPrice <= 0) {
      setError(t('deals.errValidPrice'));
      return;
    }
    setError('');
    onSubmit?.({
      quantity: Math.round(numQty),
      unitPrice: Math.round(numPrice),
      message: message.trim(),
    });
    onClose?.();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={mode === 'counter' ? t('deals.counterOffer') : t('marketplace.makeOffer')}
      description={
        mode === 'counter'
          ? t('deals.counterOfferDesc')
          : t('deals.makeOfferDesc')
      }
      className="max-h-[92vh] overflow-y-auto"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="rounded-2xl border border-[#EFE7DB] bg-[#FAF7F2] p-3.5 text-xs">
          <p className="text-[#7A6F62]">{t('common.product')}</p>
          <p className="mt-0.5 text-sm font-semibold text-[#1E1A16]">{productName}</p>
          <p className="mt-1 text-[#52493F]">
            {t('deals.listedPrice')}: <strong>{formatINR(listedPrice)} {t('common.perPiece')}</strong> · MOQ: {moq} · {t('marketplace.available')}: {stock}
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[#1E1A16]">
              {t('deals.quantityRequired')}
            </span>
            <input
              type="number"
              min={moq}
              max={stock}
              required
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
              {t('deals.yourPriceUnit')}
            </span>
            <input
              type="number"
              min="1"
              required
              value={unitPrice}
              onChange={(e) => {
                setUnitPrice(e.target.value);
                setError('');
              }}
              className="min-h-[44px] w-full rounded-xl border border-[#D7CCB9] bg-white px-3.5 text-sm font-semibold text-[#1E1A16] focus:border-[#B8502C] focus:outline-none"
            />
          </label>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-[#C9DBD3] bg-[#F2F7F4] px-4 py-3">
          <span className="text-xs font-semibold text-[#1F3B34]">
            {mode === 'counter' ? t('deals.counterTotalValue') : t('deals.expectedDealValue')}
          </span>
          <span className="font-display text-xl font-medium text-[#1E1A16]">
            {formatINR(total)}
          </span>
        </div>

        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-[#1E1A16]">
            {t('deals.messageOptional')}
          </span>
          <textarea
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={
              mode === 'counter'
                ? t('deals.messageCounterPlaceholder')
                : t('deals.messageOfferPlaceholder')
            }
            className="w-full rounded-xl border border-[#D7CCB9] bg-white px-3.5 py-2.5 text-sm text-[#1E1A16] focus:border-[#B8502C] focus:outline-none"
          />
        </label>

        {error && (
          <p role="alert" className="rounded-xl bg-[#FCF4F0] px-3.5 py-2 text-xs font-semibold text-[#963E1F]">
            {error}
          </p>
        )}

        <div className="flex gap-2.5 pt-1">
          <Button type="button" variant="outline" size="md" onClick={onClose} className="flex-1">
            {t('common.cancel')}
          </Button>
          <Button type="submit" variant="primary" size="md" className="flex-1">
            {mode === 'counter' ? t('deals.sendCounter') : t('deals.sendOffer')}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
