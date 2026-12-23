import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Handshake,
  MapPin,
  Package,
  ShoppingBag,
} from 'lucide-react';
import { SmartShell } from '../components/layout/SmartShell';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/common/EmptyState';
import { ProductImage } from '../components/product/ProductImage';
import { useAuth } from '../context/AuthContext';
import { useCommerce } from '../context/CommerceContext';
import { useLanguage } from '../hooks/useLanguage';
import { ORDER_STATUS_PIPELINE, statusToKey } from '../services/orderService';
import { FadeUp } from '../components/common/MotionPrimitives';
import { formatINR } from '../utils/formatters';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { cn } from '../utils/cn';

export function OrderDetailsPage() {
  const { orderId } = useParams();
  const { t } = useLanguage();
  const { isArtisan } = useAuth();
  const { orders } = useCommerce();

  const order = orders.find((o) => o.id === orderId || o.dbId === orderId);
  useDocumentTitle(order ? `Order ${order.id}` : 'Order Not Found');

  if (!order) {
    return (
      <SmartShell title={t('orders.orderNotFoundTitle')}>
        <div className="mx-auto max-w-3xl py-12">
          <EmptyState
            icon={Package}
            title={t('orders.orderNotFoundTitle')}
            description={t('orders.orderNotFoundDesc')}
            actionLabel={t('orders.backToPurchases')}
            actionTo="/buyer/profile/purchases"
          />
        </div>
      </SmartShell>
    );
  }

  const isNegotiated = order.purchaseType === 'negotiated';
  const isBulk = order.purchaseType === 'bulk';
  const isCancelled = order.status === 'Cancelled';
  const activeStepIdx = isCancelled
    ? -1
    : Math.max(0, ORDER_STATUS_PIPELINE.indexOf(order.status));

  const purchasesPath = isArtisan ? '/artisan/profile/sales' : '/buyer/profile/purchases';

  return (
    <SmartShell
      title={`${t('orders.orderIdLabel')}: ${order.id}`}
      subtitle={t('orders.orderPlacedSuccess')}
    >
      <div className="mx-auto max-w-5xl space-y-7 py-4 sm:py-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button to={purchasesPath} variant="ghost" size="sm" leftIcon={ArrowLeft}>
            {t('orders.backToPurchases')}
          </Button>
          <Button to="/marketplace" variant="outline" size="sm">
            {t('cart.continueShopping')}
          </Button>
        </div>

        {/* Success / Status Hero */}
        <FadeUp className="rounded-[28px] border border-[#C5D8D0] bg-gradient-to-br from-[#F2F7F4] via-[#FAF7F2] to-[#FFFFFF] p-7 sm:p-9">
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <span
                className={cn(
                  'flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm',
                  isCancelled ? 'bg-[#B8502C]' : 'bg-[#1F3B34]'
                )}
              >
                {isCancelled ? (
                  <AlertTriangle className="h-7 w-7" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
                )}
              </span>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    tone={isNegotiated ? 'terracotta' : isBulk ? 'zari' : 'forest'}
                    icon={isNegotiated ? Handshake : ShoppingBag}
                  >
                    {isNegotiated
                      ? t('orders.negotiatedPurchase')
                      : isBulk
                        ? 'Bulk Order'
                        : t('orders.directPurchase')}
                  </Badge>
                  <Badge tone={isCancelled ? 'neutral' : 'zari'}>
                    {t(`orders.statuses.${statusToKey(order.status)}`)}
                  </Badge>
                </div>

                <h1 className="mt-2 font-display text-3xl font-medium tracking-[-0.025em] text-[#1E1A16] sm:text-4xl">
                  {isCancelled
                    ? t('orders.statuses.cancelled')
                    : t('orders.orderPlacedSuccess')}
                </h1>

                <p className="mt-1 text-sm text-[#52493F]">
                  {t('orders.orderIdLabel')}:{' '}
                  <span className="font-mono font-semibold text-[#1E1A16]">{order.id}</span> ·{' '}
                  {order.createdAt}
                </p>
              </div>
            </div>

            <div className="sm:text-right">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A6F62]">
                {t('orders.totalAmount')}
              </p>
              <p className="font-display text-3xl font-medium text-[#1E1A16]">
                {formatINR(order.total)}
              </p>
            </div>
          </div>
        </FadeUp>

        {/* Order Tracking Timeline */}
        <FadeUp delay={0.05} className="rounded-[24px] border border-[#E8E0D4] bg-white p-6 sm:p-7">
          <h2 className="font-display text-2xl font-medium text-[#1E1A16]">
            {t('orders.trackingTimeline')}
          </h2>

          {isCancelled ? (
            <p className="mt-4 rounded-2xl border border-[#EBCAB9] bg-[#FCF4F0] px-4 py-3 text-sm font-semibold text-[#963E1F]">
              {t('orders.cancelledBanner')}
            </p>
          ) : (
            <ol className="mt-6 grid gap-5 sm:grid-cols-5 sm:gap-2">
              {ORDER_STATUS_PIPELINE.map((step, idx) => {
                const done = idx <= activeStepIdx;
                const isCurrent = idx === activeStepIdx;
                const historyEntry = order.statusHistory?.find((h) => h.status === step);
                return (
                  <li key={step} className="relative flex items-start gap-3 sm:flex-col sm:items-center sm:text-center">
                    <span
                      className={cn(
                        'relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold transition',
                        done
                          ? 'border-[#1F3B34] bg-[#1F3B34] text-white'
                          : 'border-[#DFD5C5] bg-[#FAF7F2] text-[#9A8E7E]',
                        isCurrent && 'ring-4 ring-[#1F3B34]/15'
                      )}
                    >
                      {done ? <Check className="h-4 w-4" strokeWidth={2.8} aria-hidden="true" /> : idx + 1}
                    </span>
                    <div>
                      <p
                        className={cn(
                          'text-xs font-semibold sm:mt-2',
                          done ? 'text-[#1E1A16]' : 'text-[#8B8071]'
                        )}
                      >
                        {t(`orders.statuses.${statusToKey(step)}`)}
                      </p>
                      {historyEntry?.timestamp && (
                        <p className="mt-0.5 text-[10px] text-[#7A6F62]">
                          {historyEntry.timestamp}
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </FadeUp>

        {/* Items + Delivery Address */}
        <div className="grid gap-6 lg:grid-cols-12">
          <section className="rounded-[24px] border border-[#E8E0D4] bg-white p-6 lg:col-span-8">
            <h2 className="font-display text-2xl font-medium text-[#1E1A16]">
              {t('orders.itemsOrdered')}
            </h2>

            <div className="mt-4 divide-y divide-[#F2ECE1]">
              {order.items.map((item) => (
                <article
                  key={`${item.productId}-${item.unitPrice}`}
                  className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center"
                >
                  {item.productImage && (
                    <Link
                      to={`/marketplace/product/${item.productId}`}
                      className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-[#F2ECE1]"
                    >
                      <ProductImage
                        image={item.productImage}
                        alt={item.productName}
                        className="h-full w-full object-cover"
                      />
                    </Link>
                  )}

                  <div className="min-w-0 flex-1 space-y-1">
                    <Link
                      to={`/marketplace/product/${item.productId}`}
                      className="font-display text-xl font-medium text-[#1E1A16] hover:text-[#963E1F]"
                    >
                      {item.productName}
                    </Link>
                    <p className="text-xs text-[#7A6F62]">
                      {t('orders.artisanPrefix')}:{' '}
                      <Link
                        to={`/artisan/${item.artisanId}`}
                        className="font-semibold text-[#1F3B34] hover:underline"
                      >
                        {item.artisanName}
                      </Link>
                    </p>
                    <p className="text-xs text-[#52493F]">
                      {item.quantity} × {formatINR(item.unitPrice)}
                      {isNegotiated && item.listedPrice !== item.unitPrice && (
                        <span className="ml-2 font-semibold text-[#1F3B34]">
                          ({t('orders.listedPrice')}: {formatINR(item.listedPrice)} ·{' '}
                          {t('orders.agreedPrice')}: {formatINR(item.unitPrice)})
                        </span>
                      )}
                    </p>
                  </div>

                  <p className="font-display text-xl font-medium text-[#1E1A16]">
                    {formatINR(item.subtotal)}
                  </p>
                </article>
              ))}
            </div>
          </section>

          <aside className="space-y-4 rounded-[24px] border border-[#E8E0D4] bg-white p-6 lg:col-span-4">
            <h2 className="inline-flex items-center gap-2 font-display text-xl font-medium text-[#1E1A16]">
              <MapPin className="h-4 w-4 text-[#B8502C]" aria-hidden="true" />
              {t('orders.deliveryAddress')}
            </h2>

            <div className="space-y-1 text-sm text-[#52493F]">
              <p className="font-semibold text-[#1E1A16]">
                {order.deliveryAddress?.name || order.buyerName}
              </p>
              <p>{order.deliveryAddress?.address}</p>
              <p>
                {[
                  order.deliveryAddress?.city,
                  order.deliveryAddress?.state,
                  order.deliveryAddress?.pincode,
                ]
                  .filter(Boolean)
                  .join(', ')}
              </p>
              {order.deliveryAddress?.phone && (
                <p className="pt-1 text-xs text-[#7A6F62]">{order.deliveryAddress.phone}</p>
              )}
            </div>

            <div className="border-t border-[#F2ECE1] pt-4 text-xs text-[#7A6F62]">
              <p>
                {t('orders.purchaseTypeLabel')}:{' '}
                <strong className="text-[#1E1A16]">
                  {isNegotiated
                    ? t('orders.negotiatedPurchase')
                    : t('orders.directPurchase')}
                </strong>
              </p>
              <p className="mt-2 leading-relaxed">{t('orders.demoOrderNote')}</p>
            </div>
          </aside>
        </div>
      </div>
    </SmartShell>
  );
}
