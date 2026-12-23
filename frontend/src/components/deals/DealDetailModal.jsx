import { CheckCircle2 } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { DealStatusBadge } from './DealStatusBadge';
import { NegotiationTimeline } from './NegotiationTimeline';
import { formatINR } from '../../utils/formatters';
import { useLanguage } from '../../hooks/useLanguage';

export function DealDetailModal({
  deal,
  viewerRole, // 'buyer' | 'artisan'
  onClose,
  onAccept,
  onCounter,
  onReject,
}) {
  const { t } = useLanguage();
  if (!deal) return null;

  const isConfirmed = deal.status === 'deal_confirmed';
  const isRejected = deal.status === 'rejected';
  const isMyTurn =
    !isConfirmed &&
    !isRejected &&
    deal.currentOffer?.senderRole !== viewerRole;

  return (
    <Modal
      open={Boolean(deal)}
      onClose={onClose}
      title={deal.productName}
      description={`${deal.buyerName} ↔ ${deal.artisanName}`}
      className="max-h-[92vh] max-w-2xl overflow-y-auto"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <DealStatusBadge status={deal.status} />
          <span className="font-mono text-xs text-[#7A6F62]">{deal.id}</span>
        </div>

        {/* Confirmed Deal Summary */}
        {isConfirmed && (
          <div className="rounded-2xl border border-[#C5D8D0] bg-[#F2F7F4] p-4 sm:p-5">
            <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1F3B34]">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              {t('deals.status.deal_confirmed')}
            </p>
            <dl className="mt-3 grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
              <div>
                <dt className="text-[#52493F]">{t('deals.quantity')}</dt>
                <dd className="font-semibold text-[#1E1A16]">
                  {deal.agreedQuantity || deal.currentOffer.quantity} {t('common.pieces')}
                </dd>
              </div>
              <div>
                <dt className="text-[#52493F]">{t('deals.agreedPrice')}</dt>
                <dd className="font-semibold text-[#1E1A16]">
                  {formatINR(deal.agreedPrice || deal.currentOffer.unitPrice)} {t('common.perPiece')}
                </dd>
              </div>
              <div>
                <dt className="text-[#52493F]">{t('deals.totalDealValue')}</dt>
                <dd className="font-semibold text-[#1F3B34]">
                  {formatINR(deal.agreedTotal || deal.currentOffer.total)}
                </dd>
              </div>
              <div>
                <dt className="text-[#52493F]">{t('deals.buyerLabel')}</dt>
                <dd className="font-semibold text-[#1E1A16]">{deal.buyerName}</dd>
              </div>
              <div>
                <dt className="text-[#52493F]">{t('deals.artisanLabel')}</dt>
                <dd className="font-semibold text-[#1E1A16]">{deal.artisanName}</dd>
              </div>
              <div>
                <dt className="text-[#52493F]">{t('deals.listedPriceUnchanged')}</dt>
                <dd className="font-medium text-[#7A6F62]">{formatINR(deal.listedPrice)} {t('common.perPiece')}</dd>
              </div>
            </dl>
          </div>
        )}

        {/* Current Offer Summary */}
        {!isConfirmed && (
          <div className="grid grid-cols-2 gap-3 rounded-2xl border border-[#EFE7DB] bg-[#FAF7F2] p-4 text-xs sm:grid-cols-4">
            <div>
              <p className="text-[#7A6F62]">{t('deals.quantity')}</p>
              <p className="mt-0.5 text-sm font-semibold text-[#1E1A16]">
                {deal.currentOffer.quantity} {t('common.pcs')}
              </p>
            </div>
            <div>
              <p className="text-[#7A6F62]">{t('deals.listedPrice')}</p>
              <p className="mt-0.5 text-sm font-medium text-[#52493F]">
                {formatINR(deal.listedPrice)}
              </p>
            </div>
            <div>
              <p className="text-[#7A6F62]">{t('deals.currentOffer')}</p>
              <p className="mt-0.5 text-sm font-semibold text-[#963E1F]">
                {formatINR(deal.currentOffer.unitPrice)} {t('common.perPc')}
              </p>
            </div>
            <div>
              <p className="text-[#7A6F62]">{t('deals.totalValue')}</p>
              <p className="mt-0.5 text-sm font-semibold text-[#1E1A16]">
                {formatINR(deal.currentOffer.total)}
              </p>
            </div>
          </div>
        )}

        {/* Full History Timeline */}
        <NegotiationTimeline history={deal.history} />

        {/* Contextual Actions */}
        {isMyTurn && (
          <div className="flex flex-wrap gap-2.5 border-t border-[#EFE8DC] pt-4">
            <Button
              type="button"
              variant="primary"
              size="md"
              className="flex-1 bg-[#1F3B34] text-white hover:bg-[#172C26]"
              onClick={() => onAccept?.(deal)}
            >
              {t('deals.accept')} {formatINR(deal.currentOffer.unitPrice)}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="md"
              className="flex-1"
              onClick={() => onCounter?.(deal)}
            >
              {t('deals.counterOffer')}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="md"
              className="text-[#963E1F]"
              onClick={() => onReject?.(deal)}
            >
              {t('deals.reject')}
            </Button>
          </div>
        )}
      </div>
    </Modal>
  );
}
