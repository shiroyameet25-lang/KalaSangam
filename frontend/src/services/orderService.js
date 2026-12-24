/**
 * Canonical order types separating direct, bulk, and negotiated purchases.
 * Never mutates marketplace listed product prices.
 */
export const ORDER_TYPES = {
  DIRECT_PURCHASE: 'DIRECT_PURCHASE',
  BULK_ORDER: 'BULK_ORDER',
  NEGOTIATED_PURCHASE: 'NEGOTIATED_PURCHASE',
};

export function resolveOrderType(order) {
  if (!order) return ORDER_TYPES.DIRECT_PURCHASE;
  if (order.orderType && ORDER_TYPES[order.orderType]) return order.orderType;
  if (order.purchaseType === 'negotiated' || order.dealId) {
    return ORDER_TYPES.NEGOTIATED_PURCHASE;
  }
  const totalQty = (order.items || []).reduce((s, i) => s + (Number(i.quantity) || 0), 0);
  if (order.purchaseType === 'bulk' || totalQty >= 10) {
    return ORDER_TYPES.BULK_ORDER;
  }
  return ORDER_TYPES.DIRECT_PURCHASE;
}

export function getOrdersByBuyerId(buyerId, orders = []) {
  if (!buyerId || !Array.isArray(orders)) return orders || [];
  return orders.filter((o) => o.buyerId === buyerId);
}

export function getOrdersByArtisanId(artisanId, orders = []) {
  if (!artisanId || !Array.isArray(orders)) return [];
  return orders.filter((o) =>
    (o.items || []).some((item) => item.artisanId === artisanId) ||
    o.artisanId === artisanId
  );
}

/**
 * Persistent Demo Order Management service backed by localStorage.
 * Keeps direct and negotiated purchases cleanly separated and supports
 * the full B2B status lifecycle.
 */

export const ORDERS_STORAGE_KEY = 'kalasangam_orders_v1';
export const ORDER_SEQ_KEY = 'kalasangam_order_seq_v1';

export const ORDER_STATUS_PIPELINE = [
  'Order Placed',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
];

export const ALL_ORDER_STATUSES = [...ORDER_STATUS_PIPELINE, 'Cancelled'];

export function statusToKey(status) {
  const map = {
    'Order Placed': 'orderPlaced',
    Confirmed: 'confirmed',
    Processing: 'processing',
    Shipped: 'shipped',
    Delivered: 'delivered',
    Cancelled: 'cancelled',
    Pending: 'pending',
  };
  return map[status] || 'orderPlaced';
}

function nowFormatted() {
  return new Date().toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function readOrders() {
  return [];
}

export function writeOrders(orders) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
  } catch {
    // ignore
  }
}

export function generateOrderId() {
  if (typeof window === 'undefined') {
    return `KS-2026-00124`;
  }
  try {
    const current = Number(window.localStorage.getItem(ORDER_SEQ_KEY)) || 124;
    window.localStorage.setItem(ORDER_SEQ_KEY, String(current + 1));
    return `KS-2026-${String(current).padStart(5, '0')}`;
  } catch {
    return `KS-2026-${String(Math.floor(124 + Math.random() * 900)).padStart(5, '0')}`;
  }
}

export function createOrderRecord({
  buyerId,
  buyerName,
  buyerEmail,
  buyerPhone,
  items,
  deliveryAddress,
  purchaseType = 'direct',
  dealId = null,
}) {
  const normalizedItems = items.map((item) => {
    const qty = Math.max(1, Number(item.quantity) || 1);
    const unitPrice = Number(item.unitPrice) || 0;
    return {
      productId: item.productId,
      artisanId: item.artisanId || 'meera-devi',
      artisanName: item.artisanName || 'KalaSangam Artisan',
      productName: item.productName,
      productImage: item.productImage || '',
      quantity: qty,
      unitPrice,
      listedPrice: Number(item.listedPrice ?? unitPrice),
      subtotal: qty * unitPrice,
    };
  });

  const subtotal = normalizedItems.reduce((sum, i) => sum + i.subtotal, 0);
  const timestamp = nowFormatted();

  const totalQty = normalizedItems.reduce((sum, i) => sum + i.quantity, 0);
  const resolvedOrderType =
    purchaseType === 'negotiated' || dealId
      ? ORDER_TYPES.NEGOTIATED_PURCHASE
      : purchaseType === 'bulk' || totalQty >= 10
        ? ORDER_TYPES.BULK_ORDER
        : ORDER_TYPES.DIRECT_PURCHASE;

  const firstItem = normalizedItems[0];

  const newOrderId = generateOrderId();

  return {
    id: newOrderId,
    orderId: newOrderId,
    buyerId: buyerId || 'guest-buyer',
    buyerName: buyerName || 'Demo Buyer',
    buyerEmail: buyerEmail || '',
    buyerPhone: buyerPhone || deliveryAddress?.phone || '',
    artisanId: firstItem?.artisanId || null,
    productId: firstItem?.productId || null,
    productSnapshot: firstItem
      ? {
          id: firstItem.productId,
          name: firstItem.productName,
          image: firstItem.productImage,
          listedPrice: firstItem.listedPrice,
        }
      : null,
    artisanSnapshot: firstItem
      ? {
          id: firstItem.artisanId,
          name: firstItem.artisanName,
        }
      : null,
    purchaseType: resolvedOrderType === ORDER_TYPES.NEGOTIATED_PURCHASE ? 'negotiated' : resolvedOrderType === ORDER_TYPES.BULK_ORDER ? 'bulk' : 'direct',
    orderType: resolvedOrderType,
    dealId,
    items: normalizedItems,
    quantity: totalQty,
    unitPrice: firstItem?.unitPrice || 0,
    subtotal,
    total: subtotal,
    totalAmount: subtotal,
    deliveryAddress: {
      name: deliveryAddress?.name || buyerName || '',
      phone: deliveryAddress?.phone || buyerPhone || '',
      address: deliveryAddress?.address || '',
      city: deliveryAddress?.city || '',
      state: deliveryAddress?.state || '',
      pincode: deliveryAddress?.pincode || '',
    },
    status: 'Order Placed',
    statusHistory: [{ status: 'Order Placed', timestamp }],
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

export function buildOrderTimestamp() {
  return nowFormatted();
}
