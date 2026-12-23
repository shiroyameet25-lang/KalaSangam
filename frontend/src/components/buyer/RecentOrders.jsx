import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { useCatalog } from '../../context/CatalogContext';
import { FadeUp } from '../common/MotionPrimitives';
import { ProductImage } from '../product/ProductImage';
import { formatINR } from '../../utils/formatters';

function getOrderTone(status = '') {
  const s = status.toLowerCase();
  if (s.includes('delivered')) return 'forest';
  if (s.includes('shipped')) return 'zari';
  if (s.includes('processing') || s.includes('packed') || s.includes('placed')) return 'terracotta';
  return 'neutral';
}

export function RecentOrders({ orders = [] }) {
  const { products } = useCatalog();
  const recent = orders.slice(0, 4);

  const getProductInfo = (order) => {
    const firstItem = order.items?.[0];
    const match = products.find(
      (p) =>
        p.dbId === (firstItem?.productId || order.productId) ||
        p.slug === (firstItem?.productId || order.productId)
    );
    return {
      slug: match?.slug || order.productId || '',
      name: firstItem?.productName || match?.name || order.productName || 'Order Item',
      image: firstItem?.productImage || match?.image || '',
      artisanSlug: match?.artisanSlug || order.artisanSlug || '',
      artisanName: match?.artisanName || order.artisanName || 'KalaSangam Artisan',
      price: Number(order.total ?? order.totalAmount ?? order.price ?? 0),
      date: order.createdAt || order.orderedAt || '',
    };
  };

  return (
    <FadeUp className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#1F3B34]">
            Order History
          </p>
          <h2 className="mt-1 font-display text-2xl font-medium tracking-[-0.02em] text-[#1E1A16] sm:text-[28px]">
            Recent Orders
          </h2>
        </div>
        <Link
          to="/orders"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#1F3B34] underline-offset-4 hover:underline"
        >
          <span>View All Orders</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      {recent.length === 0 ? (
        <p className="rounded-[22px] border border-dashed border-[#D7CCB9] bg-white px-5 py-8 text-center text-sm text-[#7A6F62]">
          No orders yet. Explore the marketplace to place your first direct, bulk, or negotiated order.
        </p>
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-[22px] border border-[#E8E0D4] bg-white md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#EFE8DC] bg-[#FBF8F3] text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A6F62]">
                    <th className="px-5 py-3.5">Product</th>
                    <th className="px-4 py-3.5">Order ID</th>
                    <th className="px-4 py-3.5">Date</th>
                    <th className="px-4 py-3.5">Total</th>
                    <th className="px-5 py-3.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2ECE1]">
                  {recent.map((order) => {
                    const info = getProductInfo(order);
                    return (
                      <tr key={order.id} className="transition hover:bg-[#FAF7F2]/60">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3.5">
                            <Link
                              to={`/orders/${order.dbId || order.id}`}
                              className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[#F2ECE1]"
                            >
                              {info.image ? (
                                <ProductImage
                                  image={info.image}
                                  alt={info.name}
                                  className="h-full w-full object-cover"
                                />
                              ) : null}
                            </Link>
                            <div className="min-w-0">
                              <Link
                                to={`/orders/${order.dbId || order.id}`}
                                className="block truncate font-semibold text-[#1E1A16] hover:text-[#963E1F]"
                              >
                                {info.name}
                              </Link>
                              <span className="block truncate text-xs text-[#7A6F62]">
                                {info.artisanName}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4 font-mono text-xs font-semibold text-[#52493F]">
                          {order.orderId || order.id}
                        </td>
                        <td className="px-4 py-4 text-xs text-[#52493F]">{info.date}</td>
                        <td className="px-4 py-4 font-semibold text-[#1E1A16]">
                          {formatINR(info.price)}
                        </td>
                        <td className="px-5 py-4 text-right">
                          <Badge tone={getOrderTone(order.status)}>{order.status}</Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-3 md:hidden">
            {recent.map((order) => {
              const info = getProductInfo(order);
              return (
                <article
                  key={`mob-${order.id}`}
                  className="rounded-[20px] border border-[#E8E0D4] bg-white p-4"
                >
                  <div className="flex items-start gap-3.5">
                    <Link
                      to={`/orders/${order.dbId || order.id}`}
                      className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#F2ECE1]"
                    >
                      {info.image ? (
                        <ProductImage
                          image={info.image}
                          alt={info.name}
                          className="h-full w-full object-cover"
                        />
                      ) : null}
                    </Link>
                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/orders/${order.dbId || order.id}`}
                        className="block truncate font-display text-[17px] font-medium text-[#1E1A16]"
                      >
                        {info.name}
                      </Link>
                      <span className="block truncate text-xs text-[#7A6F62]">
                        {info.artisanName}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#F2ECE1] pt-3 text-xs">
                    <span className="font-mono text-[#7A6F62]">
                      {order.orderId || order.id} · {info.date}
                    </span>
                    <span className="font-semibold text-[#1E1A16]">{formatINR(info.price)}</span>
                  </div>
                  <div className="mt-2.5">
                    <Badge tone={getOrderTone(order.status)}>{order.status}</Badge>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}

      <p className="text-[11px] text-[#7A6F62]">
        Live orders synced from your KalaBackend account.
      </p>
    </FadeUp>
  );
}
