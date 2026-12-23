import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Handshake,
  Package,
  RotateCcw,
  ShoppingBag,
  Store,
} from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/common/EmptyState';
import { ProductImage } from '../components/product/ProductImage';
import { useCommerce } from '../context/CommerceContext';
import { useCatalog } from '../context/CatalogContext';
import { getPublicArtisanProfile } from '../services/artisanService';
import { ORDER_TYPES, resolveOrderType, statusToKey } from '../services/orderService';
import { formatINR } from '../utils/formatters';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useLanguage } from '../hooks/useLanguage';

const ORDER_FILTER_TABS = [
  { id: 'all', label: 'All' },
  { id: ORDER_TYPES.DIRECT_PURCHASE, label: 'Direct Purchases' },
  { id: ORDER_TYPES.BULK_ORDER, label: 'Bulk Orders' },
  { id: ORDER_TYPES.NEGOTIATED_PURCHASE, label: 'Negotiated Orders' },
  { id: 'pending', label: 'Pending' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
];

export function BuyerOrders() {
  useDocumentTitle('My Orders');
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { orders, addToCart } = useCommerce();
  const { getProductByKey } = useCatalog();
  const [activeFilter, setActiveFilter] = useState('all');

  const filtered = useMemo(() => {
    if (activeFilter === 'all') return orders;
    return orders.filter((o) => {
      const orderType = resolveOrderType(o);
      if (
        activeFilter === ORDER_TYPES.DIRECT_PURCHASE ||
        activeFilter === ORDER_TYPES.BULK_ORDER ||
        activeFilter === ORDER_TYPES.NEGOTIATED_PURCHASE
      ) {
        return orderType === activeFilter;
      }
      if (activeFilter === 'pending') {
        return ['Order Placed', 'Confirmed', 'Processing', 'Shipped', 'Pending'].includes(o.status);
      }
      if (activeFilter === 'completed') {
        return o.status === 'Delivered';
      }
      if (activeFilter === 'cancelled') {
        return o.status === 'Cancelled';
      }
      return true;
    });
  }, [orders, activeFilter]);

  const handleBuyAgain = (item) => {
    const prod = getProductByKey(item?.productId);
    if (!prod) {
      navigate('/marketplace');
      return;
    }
    addToCart(prod, Math.max(prod.moq || 1, Number(item.quantity) || 1));
    navigate('/buyer/cart');
  };

  return (
    <Layout>
      <div className="mx-auto max-w-5xl space-y-8 px-5 py-10 sm:px-8 sm:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E8E0D4] pb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E2ECE8] px-3 py-1 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#1F3B34]">
              <Package className="h-3 w-3" aria-hidden="true" />
              {t('buyer.ordersBadge')}
            </span>
            <h1 className="mt-3 font-display text-3xl font-medium text-[#1E1A16] sm:text-4xl">
              {t('orders.myPurchasesTitle')}
            </h1>
            <p className="mt-1 text-sm text-[#52493F]">
              {t('orders.demoOrderNote')}
            </p>
          </div>
          <Button to="/marketplace" variant="outline" size="sm" rightIcon={ArrowRight}>
            {t('buyer.continueBrowsing')}
          </Button>
        </div>

        <div className="flex flex-wrap gap-2">
          {ORDER_FILTER_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveFilter(tab.id)}
              className={`min-h-[34px] rounded-full border px-3.5 text-xs font-semibold transition cursor-pointer ${
                activeFilter === tab.id
                  ? 'border-[#1F3B34] bg-[#1F3B34] text-white'
                  : 'border-[#E5DCCD] bg-white text-[#52493F] hover:border-[#1F3B34]/40'
              }`}
            >
              {tab.id === 'all' ? t('orders.filterAll') : tab.label}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={ShoppingBag}
            title={t('orders.myPurchasesEmpty')}
            description={t('orders.myPurchasesEmptyDesc')}
            actionLabel={t('cart.continueShopping')}
            actionTo="/marketplace"
          />
        ) : (
          <div className="space-y-4">
            {filtered.map((order) => {
              const firstItem = order.items?.[0];
              const orderType = resolveOrderType(order);
              const isNegotiated = orderType === ORDER_TYPES.NEGOTIATED_PURCHASE;
              const isBulk = orderType === ORDER_TYPES.BULK_ORDER;
              const artisanId = firstItem?.artisanId || order.artisanId || 'meera-devi';
              const artisanPublic = getPublicArtisanProfile(artisanId);
              const totalQty = order.items.reduce((s, i) => s + i.quantity, 0);

              return (
                <article
                  key={order.id}
                  className="flex flex-col justify-between gap-4 rounded-[22px] border border-[#E8E0D4] bg-white p-5 sm:flex-row sm:items-center sm:p-6"
                >
                  <div className="flex items-start gap-4">
                    {firstItem?.productImage && (
                      <ProductImage
                        image={firstItem.productImage}
                        alt={firstItem.productName}
                        className="h-16 w-16 shrink-0 rounded-2xl bg-[#F2ECE1] object-cover"
                      />
                    )}
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-mono font-semibold text-[#1E1A16]">{order.id}</span>
                        <Badge
                          tone={isNegotiated ? 'terracotta' : isBulk ? 'zari' : 'forest'}
                          icon={isNegotiated ? Handshake : isBulk ? Building2 : ShoppingBag}
                        >
                          {isNegotiated
                            ? t('orders.negotiatedPurchase')
                            : isBulk
                              ? 'Bulk Order'
                              : t('orders.directPurchase')}
                        </Badge>
                        <span className="text-[#7A6F62]">{order.createdAt}</span>
                      </div>
                      <h2 className="font-display text-xl font-medium text-[#1E1A16]">
                        {firstItem?.productName}
                        {order.items.length > 1 && (
                          <span className="ml-1.5 text-sm font-normal text-[#7A6F62]">
                            +{order.items.length - 1} more
                          </span>
                        )}
                      </h2>
                      <p className="text-xs text-[#52493F]">
                        {t('orders.artisanPrefix')}: <strong>{artisanPublic?.displayName || firstItem?.artisanName}</strong>
                        {artisanPublic?.businessName && (
                          <span className="text-[#7A6F62]"> · {artisanPublic.businessName}</span>
                        )}
                      </p>
                      <p className="text-xs text-[#7A6F62]">
                        {totalQty} {t('common.pcs')} × {formatINR(firstItem?.unitPrice || 0)}
                        {isNegotiated && firstItem?.listedPrice && firstItem.listedPrice !== firstItem.unitPrice && (
                          <span className="ml-1.5 line-through text-[#A09484]">
                            {formatINR(firstItem.listedPrice)}
                          </span>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 sm:flex-col sm:items-end sm:gap-2">
                    <p className="text-lg font-semibold text-[#1E1A16]">
                      {formatINR(order.total)}
                    </p>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E2ECE8] px-3 py-1 text-[11px] font-semibold text-[#1F3B34]">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {t(`orders.statuses.${statusToKey(order.status)}`)}
                    </span>
                    <div className="flex flex-wrap gap-2">
                      <Button to={`/buyer/orders/${order.id}`} variant="outline" size="sm">
                        {t('orders.viewOrder')}
                      </Button>
                      <Button to={`/artisan/${artisanId}`} variant="ghost" size="sm" leftIcon={Store}>
                        View Artisan
                      </Button>
                      {firstItem && (
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          leftIcon={RotateCcw}
                          onClick={() => handleBuyAgain(firstItem)}
                        >
                          Buy Again
                        </Button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
}
