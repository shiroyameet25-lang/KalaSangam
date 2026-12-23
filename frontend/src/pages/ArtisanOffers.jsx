import { useMemo, useState } from 'react';
import { Bell, CheckCircle2, ClipboardList, Handshake } from 'lucide-react';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { EmptyState } from '../components/common/EmptyState';
import { DealStatusBadge } from '../components/deals/DealStatusBadge';
import { MakeOfferModal } from '../components/deals/MakeOfferModal';
import { RejectOfferModal } from '../components/deals/RejectOfferModal';
import { DealDetailModal } from '../components/deals/DealDetailModal';
import { ProductImage } from '../components/product/ProductImage';
import { useAuth } from '../context/AuthContext';
import { useDeals } from '../context/DealsContext';
import { formatINR } from '../utils/formatters';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useLanguage } from '../hooks/useLanguage';

const FILTERS = [
  { id: 'all', labelKey: 'deals.filters.allDeals' },
  { id: 'pending', labelKey: 'deals.filters.newOffers' },
  { id: 'counter_offer', labelKey: 'deals.filters.active' },
  { id: 'deal_confirmed', labelKey: 'deals.filters.confirmedDeals' },
  { id: 'rejected', labelKey: 'deals.filters.rejected' },
];

export function ArtisanOffers() {
  useDocumentTitle('Buyer Offers & Deals');
  const { t } = useLanguage();
  const { user } = useAuth();
  const { deals, rfqs, notifications, counterOffer, acceptDeal, rejectDeal } = useDeals();

  const [filter, setFilter] = useState('all');
  const [selectedDeal, setSelectedDeal] = useState(null);
  const [counterTarget, setCounterTarget] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [acceptTarget, setAcceptTarget] = useState(null);

  const artisanNotifs = notifications.filter((n) => n.role === 'artisan').slice(0, 3);

  const filteredDeals = useMemo(() => {
    if (filter === 'all') return deals;
    return deals.filter((d) => d.status === filter);
  }, [deals, filter]);

  return (
    <DashboardLayout
      title={t('deals.buyerOffersTitle')}
      subtitle={t('deals.buyerOffersSubtitle')}
    >
      <div className="space-y-8">
        {/* Notifications */}
        {artisanNotifs.length > 0 && (
          <div className="rounded-2xl border border-[#E7D0C2] bg-[#FCF6F2] p-4 text-xs text-[#52493F]">
            <p className="mb-1.5 inline-flex items-center gap-1.5 font-semibold text-[#963E1F]">
              <Bell className="h-3.5 w-3.5" aria-hidden="true" />
              {t('deals.negotiationAlerts')}
            </p>
            <ul className="space-y-1">
              {artisanNotifs.map((n) => (
                <li key={n.id} className="flex justify-between gap-3">
                  <span>{n.message}</span>
                  <span className="shrink-0 text-[#7A6F62]">{n.time}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Filter Bar */}
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`min-h-[38px] rounded-full border px-4 text-xs font-semibold transition cursor-pointer ${
                filter === f.id
                  ? 'border-[#B8502C] bg-[#B8502C] text-white'
                  : 'border-[#E5DCCD] bg-white text-[#52493F] hover:border-[#B8502C]'
              }`}
            >
              {t(f.labelKey)}
            </button>
          ))}
        </div>

        {/* Deals Inbox */}
        {filteredDeals.length === 0 ? (
          <EmptyState
            icon={Handshake}
            title={t('deals.noDealsArtisanEmpty')}
            description={t('deals.noDealsArtisanHint')}
          />
        ) : (
          <div className="space-y-4">
            {filteredDeals.map((deal) => {
              const isConfirmed = deal.status === 'deal_confirmed';
              const isArtisanTurn =
                !isConfirmed &&
                deal.status !== 'rejected' &&
                deal.currentOffer?.senderRole === 'buyer';

              return (
                <article
                  key={deal.id}
                  className="rounded-[24px] border border-[#E8E0D4] bg-white p-5 sm:p-6"
                >
                  <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                    <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-[#F2ECE1]">
                      <ProductImage
                        image={deal.productImage}
                        alt={deal.productName}
                        className="h-full w-full object-cover"
                      />
                    </div>

                    <div className="min-w-0 flex-1 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <DealStatusBadge status={deal.status} />
                          {isArtisanTurn && (
                            <span className="rounded-full bg-[#FCF4F0] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#963E1F]">
                              {t('deals.actionNeeded')}
                            </span>
                          )}
                        </div>
                        <span className="font-mono text-[11px] text-[#7A6F62]">{deal.updatedAt}</span>
                      </div>

                      <h2 className="font-display text-2xl font-medium text-[#1E1A16]">
                        {deal.productName}
                      </h2>
                      <p className="text-xs text-[#52493F]">
                        {t('deals.buyerLabel')}: <strong className="text-[#1E1A16]">{deal.buyerName}</strong>
                      </p>

                      <div className="grid grid-cols-2 gap-3 rounded-2xl border border-[#F2ECE1] bg-[#FBF8F3] p-3.5 text-xs sm:grid-cols-4">
                        <div>
                          <p className="text-[#7A6F62]">{t('deals.requestedQty')}</p>
                          <p className="font-semibold text-[#1E1A16]">
                            {isConfirmed ? deal.agreedQuantity : deal.currentOffer.quantity} {t('common.pcs')}
                          </p>
                        </div>
                        <div>
                          <p className="text-[#7A6F62]">{t('deals.listedPrice')}</p>
                          <p className="font-medium text-[#52493F]">{formatINR(deal.listedPrice)} {t('common.perPc')}</p>
                        </div>
                        <div>
                          <p className="text-[#7A6F62]">
                            {isConfirmed ? t('deals.agreedPrice') : t('deals.buyerOffer')}
                          </p>
                          <p className="font-semibold text-[#963E1F]">
                            {formatINR(isConfirmed ? deal.agreedPrice : deal.currentOffer.unitPrice)} {t('common.perPc')}
                          </p>
                        </div>
                        <div>
                          <p className="text-[#7A6F62]">{t('deals.expectedTotal')}</p>
                          <p className="font-semibold text-[#1E1A16]">
                            {formatINR(isConfirmed ? deal.agreedTotal : deal.currentOffer.total)}
                          </p>
                        </div>
                      </div>

                      {deal.currentOffer?.message && (
                        <p className="text-xs italic text-[#52493F]">
                          “{deal.currentOffer.message}”
                        </p>
                      )}

                      {isConfirmed && (
                        <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1F3B34]">
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          {t('deals.status.deal_confirmed')} ({deal.agreedQuantity} {t('common.pcs')} @ {formatINR(deal.agreedPrice)}{t('common.perPc')} = {formatINR(deal.agreedTotal)})
                        </p>
                      )}

                      <div className="flex flex-wrap gap-2 pt-1">
                        {isArtisanTurn && (
                          <>
                            <Button
                              type="button"
                              variant="primary"
                              size="sm"
                              className="bg-[#1F3B34] text-white hover:bg-[#172C26]"
                              onClick={() => setAcceptTarget(deal)}
                            >
                              {t('deals.accept')}
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => setCounterTarget(deal)}
                            >
                              {t('deals.counterOffer')}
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

                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedDeal(deal)}
                        >
                          {isConfirmed ? t('deals.viewDeal') : t('deals.negotiationHistory')}
                        </Button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Open Buyer Requirements (RFQs) */}
        <section className="space-y-4 border-t border-[#E8E0D4] pt-8">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1F3B34]">
              <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
              {t('deals.openRfqEyebrow')}
            </p>
            <h2 className="mt-1 font-display text-2xl font-medium text-[#1E1A16]">
              {t('deals.openRfqTitle')}
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {rfqs.map((r) => (
              <div key={r.id} className="rounded-2xl border border-[#E8E0D4] bg-white p-5 text-sm">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#B8502C]">
                  {r.category} · {r.buyerName}
                </p>
                <h3 className="mt-1 font-display text-xl font-medium text-[#1E1A16]">{r.title}</h3>
                <p className="mt-2 text-xs text-[#52493F]">
                  Needs <strong>{r.quantity} pcs</strong> · Target: <strong>{formatINR(r.targetPrice)}/pc</strong> · {r.location}
                </p>
                {r.requiredBy && <p className="mt-1 text-xs text-[#7A6F62]">Required by: {r.requiredBy}</p>}
                {r.notes && <p className="mt-1.5 text-xs italic text-[#52493F]">“{r.notes}”</p>}
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Modals */}
      <DealDetailModal
        deal={selectedDeal}
        viewerRole="artisan"
        onClose={() => setSelectedDeal(null)}
        onAccept={(d) => {
          setSelectedDeal(null);
          setAcceptTarget(d);
        }}
        onCounter={(d) => {
          setSelectedDeal(null);
          setCounterTarget(d);
        }}
        onReject={(d) => {
          setSelectedDeal(null);
          setRejectTarget(d);
        }}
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
        initialPrice={Math.round(((counterTarget?.listedPrice || 850) * 0.92) / 10) * 10}
        onSubmit={(payload) => {
          if (!counterTarget) return;
          counterOffer(counterTarget.id, {
            senderRole: 'artisan',
            senderName: user?.name || counterTarget.artisanName,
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
            actorRole: 'artisan',
            actorName: user?.name || rejectTarget.artisanName,
            reason,
          });
        }}
      />

      <Modal
        open={Boolean(acceptTarget)}
        onClose={() => setAcceptTarget(null)}
        title={t('deals.acceptDealTitle')}
        description={t('deals.acceptDealDescArtisan')}
      >
        {acceptTarget && (
          <div className="space-y-4 text-sm">
            <div className="rounded-2xl border border-[#C5D8D0] bg-[#F2F7F4] p-4 space-y-1">
              <p><strong>{acceptTarget.currentOffer.quantity} {t('common.pieces')}</strong></p>
              <p>{formatINR(acceptTarget.currentOffer.unitPrice)} {t('common.perPiece')}</p>
              <p className="pt-1 font-display text-xl font-medium text-[#1F3B34]">
                {t('deals.totalDealValue')}: {formatINR(acceptTarget.currentOffer.total)}
              </p>
            </div>
            <div className="flex gap-2.5">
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
                    actorRole: 'artisan',
                    actorName: user?.name || acceptTarget.artisanName,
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
    </DashboardLayout>
  );
}
