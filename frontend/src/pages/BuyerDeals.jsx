import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, CheckCircle2, ClipboardList, Handshake, Plus, ShoppingBag } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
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
import { useCommerce } from '../context/CommerceContext';
import { HOME_MARKETPLACE_CATEGORIES } from '../data/dummyData';
import { formatINR } from '../utils/formatters';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useLanguage } from '../hooks/useLanguage';

const FILTERS = [
  { id: 'all', labelKey: 'deals.filters.all' },
  { id: 'pending', labelKey: 'deals.filters.pending' },
  { id: 'counter_offer', labelKey: 'deals.filters.negotiating' },
  { id: 'deal_confirmed', labelKey: 'deals.filters.confirmed' },
  { id: 'rejected', labelKey: 'deals.filters.rejected' },
];

export function BuyerDeals() {
  useDocumentTitle('My Deals');
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { user } = useAuth();
  const { deals, rfqs, notifications, counterOffer, acceptDeal, rejectDeal, addRfq } = useDeals();
  const { startNegotiatedPurchase } = useCommerce();

  const [filter, setFilter] = useState('all');
  const [selectedDeal, setSelectedDeal] = useState(null);
  const [counterTarget, setCounterTarget] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [acceptTarget, setAcceptTarget] = useState(null);
  const [rfqOpen, setRfqOpen] = useState(false);

  const [rfqDraft, setRfqDraft] = useState({
    title: '',
    category: 'Home Decor',
    quantity: '200',
    targetPrice: '300',
    location: user?.location || 'Gujarat',
    requiredBy: '',
    notes: '',
  });

  const buyerNotifications = notifications.filter((n) => n.role === 'buyer').slice(0, 3);

  const filteredDeals = useMemo(() => {
    if (filter === 'all') return deals;
    return deals.filter((d) => d.status === filter);
  }, [deals, filter]);

  const handleRfqSubmit = (event) => {
    event.preventDefault();
    addRfq({
      ...rfqDraft,
      quantity: Number(rfqDraft.quantity) || 50,
      targetPrice: Number(rfqDraft.targetPrice) || 100,
      buyerName: user?.name || 'Demo Buyer',
    });
    setRfqDraft({
      title: '',
      category: 'Home Decor',
      quantity: '200',
      targetPrice: '300',
      location: user?.location || 'Gujarat',
      requiredBy: '',
      notes: '',
    });
    setRfqOpen(false);
  };

  return (
    <Layout>
      <div className="mx-auto max-w-6xl space-y-8 px-5 py-10 sm:px-8 sm:py-14">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E8E0D4] pb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E2ECE8] px-3 py-1 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#1F3B34]">
              <Handshake className="h-3.5 w-3.5" aria-hidden="true" />
              {t('deals.buyerBadge')}
            </span>
            <h1 className="mt-3 font-display text-3xl font-medium text-[#1E1A16] sm:text-4xl">
              {t('deals.myDealsTitle')}
            </h1>
            <p className="mt-1 text-sm text-[#52493F]">
              {t('deals.myDealsSubtitle')}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" size="sm" leftIcon={Plus} onClick={() => setRfqOpen(true)}>
              {t('deals.postRequirement')}
            </Button>
            <Button to="/marketplace" variant="primary" size="sm">
              {t('deals.browseMarketplace')}
            </Button>
          </div>
        </div>

        {/* Notifications Strip */}
        {buyerNotifications.length > 0 && (
          <div className="rounded-2xl border border-[#E5D8C5] bg-[#FAF6EE] p-4 text-xs text-[#52493F]">
            <p className="mb-1.5 inline-flex items-center gap-1.5 font-semibold text-[#1E1A16]">
              <Bell className="h-3.5 w-3.5 text-[#B8502C]" aria-hidden="true" />
              {t('deals.recentUpdates')}
            </p>
            <ul className="space-y-1">
              {buyerNotifications.map((n) => (
                <li key={n.id} className="flex justify-between gap-3">
                  <span>{n.message}</span>
                  <span className="shrink-0 text-[#7A6F62]">{n.time}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Filter Chips */}
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`min-h-[36px] rounded-full border px-4 text-xs font-semibold transition cursor-pointer ${
                filter === f.id
                  ? 'border-[#1F3B34] bg-[#1F3B34] text-white'
                  : 'border-[#E5DCCD] bg-white text-[#52493F] hover:border-[#1F3B34]'
              }`}
            >
              {t(f.labelKey)}
            </button>
          ))}
        </div>

        {/* Deals List */}
        {filteredDeals.length === 0 ? (
          <EmptyState
            icon={Handshake}
            title={t('deals.noDealsView')}
            description={t('deals.noDealsBuyerHint')}
            actionLabel={t('hero.ctaSecondary')}
            actionTo="/marketplace"
          />
        ) : (
          <div className="space-y-4">
            {filteredDeals.map((deal) => {
              const isConfirmed = deal.status === 'deal_confirmed';
              const artisanTurnDone =
                deal.status === 'counter_offer' &&
                deal.currentOffer?.senderRole === 'artisan';

              return (
                <article
                  key={deal.id}
                  className="rounded-[24px] border border-[#E8E0D4] bg-white p-5 transition hover:border-[#D7CCB9] sm:p-6"
                >
                  <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                    <Link
                      to={`/marketplace/product/${deal.productId}`}
                      className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-[#F2ECE1]"
                    >
                      <ProductImage
                        image={deal.productImage}
                        alt={deal.productName}
                        className="h-full w-full object-cover"
                      />
                    </Link>

                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <DealStatusBadge status={deal.status} />
                        <span className="font-mono text-[11px] text-[#7A6F62]">{deal.updatedAt}</span>
                      </div>

                      <h2 className="font-display text-2xl font-medium text-[#1E1A16]">
                        {deal.productName}
                      </h2>
                      <p className="text-xs text-[#7A6F62]">
                        {t('deals.artisanLabel')}:{' '}
                        <Link to={`/artisan/${deal.artisanId}`} className="font-semibold text-[#1F3B34] hover:underline">
                          {deal.artisanName}
                        </Link>{' '}
                        · {t('marketplace.listedPrice')}: {formatINR(deal.listedPrice)} {t('common.perPiece')}
                      </p>

                      <div className="grid grid-cols-2 gap-3 rounded-2xl border border-[#F2ECE1] bg-[#FBF8F3] p-3.5 text-xs sm:grid-cols-3">
                        <div>
                          <p className="text-[#7A6F62]">{t('deals.quantity')}</p>
                          <p className="font-semibold text-[#1E1A16]">
                            {isConfirmed ? deal.agreedQuantity : deal.currentOffer.quantity} {t('common.pieces')}
                          </p>
                        </div>
                        <div>
                          <p className="text-[#7A6F62]">
                            {isConfirmed
                              ? t('deals.agreedPrice')
                              : artisanTurnDone
                              ? t('deals.artisanCounter')
                              : t('deals.yourOffer')}
                          </p>
                          <p className="font-semibold text-[#963E1F]">
                            {formatINR(isConfirmed ? deal.agreedPrice : deal.currentOffer.unitPrice)} {t('common.perPc')}
                          </p>
                        </div>
                        <div>
                          <p className="text-[#7A6F62]">{t('deals.totalValue')}</p>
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
                          {t('deals.confirmedNote')}
                        </p>
                      )}

                      <div className="flex flex-wrap gap-2 pt-1">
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
                        {artisanTurnDone && (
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
                              {t('deals.makeCounterOffer')}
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

        {/* Buyer Posted Requirements (RFQ) */}
        <section className="space-y-4 border-t border-[#E8E0D4] pt-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B8502C]">
                <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
                {t('deals.rfqEyebrow')}
              </p>
              <h2 className="mt-1 font-display text-2xl font-medium text-[#1E1A16]">
                {t('deals.rfqTitle')}
              </h2>
            </div>
            <Button type="button" variant="outline" size="sm" leftIcon={Plus} onClick={() => setRfqOpen(true)}>
              {t('deals.postRequirement')}
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {rfqs.map((r) => (
              <div key={r.id} className="rounded-2xl border border-[#E8E0D4] bg-white p-5 text-sm">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#1F3B34]">
                  {r.category} · {r.createdAt}
                </p>
                <h3 className="mt-1 font-display text-xl font-medium text-[#1E1A16]">{r.title}</h3>
                <p className="mt-2 text-xs text-[#52493F]">
                  Quantity: <strong>{r.quantity} pcs</strong> · Target price:{' '}
                  <strong>{formatINR(r.targetPrice)}/pc</strong> · Delivery: <strong>{r.location}</strong>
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
        viewerRole="buyer"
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

      <Modal
        open={Boolean(acceptTarget)}
        onClose={() => setAcceptTarget(null)}
        title={t('deals.acceptDealTitle')}
        description={t('deals.acceptDealDescBuyer')}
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

      <Modal
        open={rfqOpen}
        onClose={() => setRfqOpen(false)}
        title={t('deals.postRfqTitle')}
        description={t('deals.postRfqDesc')}
      >
        <form onSubmit={handleRfqSubmit} className="space-y-3">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold">{t('deals.rfqProductLabel')}</span>
            <input
              type="text"
              required
              placeholder="e.g. Handmade bamboo baskets"
              value={rfqDraft.title}
              onChange={(e) => setRfqDraft({ ...rfqDraft, title: e.target.value })}
              className="min-h-[42px] w-full rounded-xl border border-[#D7CCB9] bg-white px-3 text-sm"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-1 block text-xs font-semibold">{t('deals.rfqCategoryLabel')}</span>
              <select
                value={rfqDraft.category}
                onChange={(e) => setRfqDraft({ ...rfqDraft, category: e.target.value })}
                className="min-h-[42px] w-full rounded-xl border border-[#D7CCB9] bg-white px-3 text-sm"
              >
                {HOME_MARKETPLACE_CATEGORIES.filter((c) => c.id !== 'All').map((c) => (
                  <option key={c.id} value={c.label}>
                    {t(`marketplace.categories.${c.id}`, {}, c.label)}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold">{t('deals.rfqLocationLabel')}</span>
              <input
                type="text"
                required
                value={rfqDraft.location}
                onChange={(e) => setRfqDraft({ ...rfqDraft, location: e.target.value })}
                className="min-h-[42px] w-full rounded-xl border border-[#D7CCB9] bg-white px-3 text-sm"
              />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-1 block text-xs font-semibold">{t('deals.rfqQtyLabel')}</span>
              <input
                type="number"
                min="1"
                required
                value={rfqDraft.quantity}
                onChange={(e) => setRfqDraft({ ...rfqDraft, quantity: e.target.value })}
                className="min-h-[42px] w-full rounded-xl border border-[#D7CCB9] bg-white px-3 text-sm"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold">{t('deals.rfqTargetLabel')}</span>
              <input
                type="number"
                min="1"
                required
                value={rfqDraft.targetPrice}
                onChange={(e) => setRfqDraft({ ...rfqDraft, targetPrice: e.target.value })}
                className="min-h-[42px] w-full rounded-xl border border-[#D7CCB9] bg-white px-3 text-sm"
              />
            </label>
          </div>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold">{t('deals.rfqRequiredByLabel')}</span>
            <input
              type="text"
              placeholder="e.g. 15 March"
              value={rfqDraft.requiredBy}
              onChange={(e) => setRfqDraft({ ...rfqDraft, requiredBy: e.target.value })}
              className="min-h-[42px] w-full rounded-xl border border-[#D7CCB9] bg-white px-3 text-sm"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold">{t('deals.rfqNotesLabel')}</span>
            <textarea
              rows={2}
              value={rfqDraft.notes}
              onChange={(e) => setRfqDraft({ ...rfqDraft, notes: e.target.value })}
              className="w-full rounded-xl border border-[#D7CCB9] bg-white px-3 py-2 text-sm"
            />
          </label>
          <div className="flex gap-2.5 pt-2">
            <Button type="button" variant="outline" size="md" onClick={() => setRfqOpen(false)} className="flex-1">
              {t('common.cancel')}
            </Button>
            <Button type="submit" variant="primary" size="md" className="flex-1">
              {t('deals.rfqSubmitBtn')}
            </Button>
          </div>
        </form>
      </Modal>
    </Layout>
  );
}
