import { MARKETPLACE_PRODUCTS } from '../data/dummyData';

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

function getSeedOrders() {
  const saree =
    MARKETPLACE_PRODUCTS.find((p) => p.slug === 'ajrakh-hand-block-saree' || p.id === 'ajrakh-hand-block-saree') ||
    MARKETPLACE_PRODUCTS[0];
  const dupatta =
    MARKETPLACE_PRODUCTS.find((p) => p.slug === 'handwoven-cotton-dupatta' || p.id === 'handwoven-cotton-dupatta') ||
    MARKETPLACE_PRODUCTS[0];

  return [
    {
      id: 'KS-2026-00123',
      buyerId: 'aarav-mehta',
      buyerName: 'Aarav Mehta',
      buyerEmail: 'buyer@example.com',
      buyerPhone: '+91 XXXXX XXXXX',
      purchaseType: 'negotiated',
      orderType: ORDER_TYPES.NEGOTIATED_PURCHASE,
      dealId: 'deal_seed_confirmed',
      items: [
        {
          productId: dupatta.id,
          artisanId: dupatta.artisanSlug || 'meera-devi',
          artisanName: dupatta.artisanName || 'Meera Devi Bunkar',
          productName: dupatta.name,
          productImage: dupatta.image,
          quantity: 12,
          unitPrice: Math.max(50, Math.round((dupatta.price * 0.86) / 10) * 10),
          listedPrice: dupatta.price,
          subtotal: 12 * Math.max(50, Math.round((dupatta.price * 0.86) / 10) * 10),
        },
      ],
      subtotal: 12 * Math.max(50, Math.round((dupatta.price * 0.86) / 10) * 10),
      total: 12 * Math.max(50, Math.round((dupatta.price * 0.86) / 10) * 10),
      deliveryAddress: {
        name: 'Aarav Mehta',
        phone: '+91 XXXXX XXXXX',
        address: '14 Pali Hill Lane, Bandra West',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400050',
      },
      status: 'Confirmed',
      statusHistory: [
        { status: 'Order Placed', timestamp: '18 Dec 2026, 11:20 AM' },
        { status: 'Confirmed', timestamp: '18 Dec 2026, 03:45 PM' },
      ],
      createdAt: '18 Dec 2026, 11:20 AM',
      updatedAt: '18 Dec 2026, 03:45 PM',
    },
    {
      id: 'KS-2026-00121',
      buyerId: 'aarav-mehta',
      buyerName: 'Aarav Mehta',
      buyerEmail: 'buyer@example.com',
      buyerPhone: '+91 XXXXX XXXXX',
      purchaseType: 'direct',
      orderType: ORDER_TYPES.DIRECT_PURCHASE,
      dealId: null,
      items: [
        {
          productId: saree.id,
          artisanId: saree.artisanSlug || 'meera-devi',
          artisanName: saree.artisanName || 'Meera Devi Bunkar',
          productName: saree.name,
          productImage: saree.image,
          quantity: 5,
          unitPrice: saree.price,
          listedPrice: saree.price,
          subtotal: 5 * saree.price,
        },
      ],
      subtotal: 5 * saree.price,
      total: 5 * saree.price,
      deliveryAddress: {
        name: 'Aarav Mehta',
        phone: '+91 XXXXX XXXXX',
        address: '14 Pali Hill Lane, Bandra West',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400050',
      },
      status: 'Shipped',
      statusHistory: [
        { status: 'Order Placed', timestamp: '14 Dec 2026, 09:10 AM' },
        { status: 'Confirmed', timestamp: '14 Dec 2026, 02:30 PM' },
        { status: 'Processing', timestamp: '15 Dec 2026, 10:00 AM' },
        { status: 'Shipped', timestamp: '17 Dec 2026, 04:15 PM' },
      ],
      createdAt: '14 Dec 2026, 09:10 AM',
      updatedAt: '17 Dec 2026, 04:15 PM',
    },
  ];
}

export function readOrders() {
  if (typeof window === 'undefined') return getSeedOrders();
  try {
    const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return getSeedOrders();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : getSeedOrders();
  } catch {
    return getSeedOrders();
  }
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
