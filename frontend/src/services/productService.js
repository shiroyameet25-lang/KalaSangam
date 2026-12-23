import { PRODUCTS as PRODUCTS_SOURCE } from '../data/products';

/**
 * Data-driven pricing & stock service for KalaSangam B2B Marketplace.
 * Keeps listed price immutable while supporting quantity-based bulk tiers
 * and demo inventory tracking via localStorage.
 */

export const STOCK_STORAGE_KEY = 'kalasangam_stock_v1';
export const NOTIFY_STORAGE_KEY = 'kalasangam_notify_me_v1';

// Deterministic MOQ, initial stock, and optional bulk pricing per product
const PRODUCT_COMMERCE_OVERRIDES = {
  'ajrakh-hand-block-saree': { moq: 5, stock: 42 },
  'handwoven-cotton-dupatta': { moq: 5, stock: 48 },
  'terracotta-decorative-pot': { moq: 10, stock: 64 },
  'bamboo-storage-basket': { moq: 8, stock: 36 },
  'hand-painted-wall-art': { moq: 2, stock: 18 },
  'jaipur-blue-pottery-vase': { moq: 4, stock: 28 },
  'heritage-brass-urli': { moq: 3, stock: 4 }, // low stock demo!
  'banarasi-silk-zari-stole': { moq: 5, stock: 32 },
  'odisha-carved-wood-panel': { moq: 3, stock: 15 },
  'embroidered-cushion-cover': { moq: 10, stock: 80 },
  'wooden-craft-box': { moq: 5, stock: 0 }, // out-of-stock demo!
  'dhokra-brass-jewellery': { moq: 6, stock: 54 },
};

// Products without bulk pricing demonstrate single-unit pricing fallback cleanly
const NO_BULK_IDS = new Set(['hand-painted-wall-art']);

function roundToTen(value) {
  return Math.max(50, Math.round(value / 10) * 10);
}

export function readStockMap() {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STOCK_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function writeStockMap(map) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STOCK_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore quota errors
  }
}

export function readNotifyList() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(NOTIFY_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function writeNotifyList(list) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(NOTIFY_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

export function getInitialStock(product) {
  if (!product) return 0;
  if (typeof product.availableQuantity === 'number') return product.availableQuantity;
  if (typeof product.stock === 'number') return product.stock;
  const override = PRODUCT_COMMERCE_OVERRIDES[product.id];
  if (override && typeof override.stock === 'number') return override.stock;
  return 40;
}

export function getAvailableStock(product, stockMap = null) {
  if (!product) return 0;
  const map = stockMap || readStockMap();
  if (Object.prototype.hasOwnProperty.call(map, product.id)) {
    return Math.max(0, Number(map[product.id]) || 0);
  }
  return getInitialStock(product);
}

export function buildBulkPricing(product) {
  if (!product) return [];
  if (Array.isArray(product.bulkPricing)) {
    if (product.bulkPricing.length === 0) return [];
    return [...product.bulkPricing]
      .map((tier) => ({
        minQuantity: Math.max(1, Number(tier.minQuantity) || 1),
        price: Number(tier.price) || Number(product.price) || 0,
      }))
      .sort((a, b) => a.minQuantity - b.minQuantity);
  }
  if (NO_BULK_IDS.has(product.id)) return [];

  const base = Number(product.price) || 1000;
  return [
    { minQuantity: 1, price: base },
    { minQuantity: 10, price: roundToTen(base * 0.94) },
    { minQuantity: 25, price: roundToTen(base * 0.88) },
  ];
}

export function getProductBySlug(slugOrId) {
  if (!slugOrId) return null;
  return (
    PRODUCTS_SOURCE.find((p) => p.slug === slugOrId || p.id === slugOrId) || null
  );
}

export function getProductsByArtisanId(artisanId) {
  if (!artisanId) return [];
  return PRODUCTS_SOURCE.filter((p) => p.artisanId === artisanId);
}

export function getProductsByRegion(region) {
  if (!region || region === 'All Regions') return PRODUCTS_SOURCE;
  return PRODUCTS_SOURCE.filter((p) => p.region === region);
}

export function getProductsByCategory(categoryNameOrId) {
  if (!categoryNameOrId || categoryNameOrId === 'All') return PRODUCTS_SOURCE;
  return PRODUCTS_SOURCE.filter(
    (p) => p.category === categoryNameOrId || p.categoryId === categoryNameOrId
  );
}

export function formatTierRange(tiers, index) {
  const current = tiers[index];
  const next = tiers[index + 1];
  if (!current) return '';
  if (!next) return `${current.minQuantity}+`;
  return `${current.minQuantity}–${next.minQuantity - 1}`;
}

export function getProductPricing(product, stockMap = null) {
  if (!product) {
    return {
      listedPrice: 0,
      unitLabel: 'piece',
      moq: 1,
      availableStock: 0,
      isOutOfStock: true,
      isLowStock: false,
      bulkPricing: [],
      hasBulkPricing: false,
    };
  }

  const override = PRODUCT_COMMERCE_OVERRIDES[product.id] || {};
  const listedPrice = Number(product.price) || 0;
  const moq = Math.max(1, Number(product.moq) || override.moq || 5);
  const availableStock = getAvailableStock(product, stockMap);
  const bulkPricing = buildBulkPricing(product);
  const hasBulkPricing = bulkPricing.length > 1;

  return {
    listedPrice,
    unitLabel: product.unitLabel || 'piece',
    moq,
    availableStock,
    isOutOfStock: availableStock <= 0,
    isLowStock: availableStock > 0 && availableStock <= Math.max(5, moq),
    bulkPricing,
    hasBulkPricing,
  };
}

/**
 * Returns the exact unit price & savings for a given product and quantity.
 * Listed price is NEVER modified.
 */
export function getApplicableTier(product, quantity, stockMap = null) {
  const info = getProductPricing(product, stockMap);
  const qty = Math.max(0, Number(quantity) || 0);
  if (!info.hasBulkPricing || qty <= 0) {
    return {
      ...info,
      unitPrice: info.listedPrice,
      savingsPerUnit: 0,
      totalSavings: 0,
      subtotal: qty * info.listedPrice,
      isBulkApplied: false,
      tierIndex: 0,
    };
  }

  let tierIndex = 0;
  for (let i = 0; i < info.bulkPricing.length; i += 1) {
    if (qty >= info.bulkPricing[i].minQuantity) {
      tierIndex = i;
    }
  }
  const activeTier = info.bulkPricing[tierIndex];
  const unitPrice = activeTier ? activeTier.price : info.listedPrice;
  const savingsPerUnit = Math.max(0, info.listedPrice - unitPrice);
  const isBulkApplied = savingsPerUnit > 0;

  return {
    ...info,
    unitPrice,
    savingsPerUnit,
    totalSavings: savingsPerUnit * qty,
    subtotal: unitPrice * qty,
    isBulkApplied,
    tierIndex,
  };
}

export function getEffectiveDefaultQuantity(product, stockMap = null) {
  const info = getProductPricing(product, stockMap);
  if (info.availableStock <= 0) return 0;
  return Math.min(info.moq, info.availableStock);
}
