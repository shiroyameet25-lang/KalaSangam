/**
 * Deterministic B2B enrichment layer (MOQ, stock, bulk pricing tiers) layered
 * cleanly over existing MARKETPLACE_PRODUCTS without duplicating product data.
 */

const B2B_OVERRIDES = {
  'ajrakh-hand-block-saree': { moq: 15, stock: 180 },
  'handwoven-cotton-dupatta': { moq: 20, stock: 250 },
  'terracotta-decorative-pot': { moq: 25, stock: 300 },
  'bamboo-storage-basket': { moq: 20, stock: 240 },
  'hand-painted-wall-art': { moq: 10, stock: 120 },
  'jaipur-blue-pottery-vase': { moq: 12, stock: 150 },
  'heritage-brass-urli': { moq: 10, stock: 110 },
  'banarasi-silk-zari-stole': { moq: 10, stock: 140 },
  'odisha-carved-wood-panel': { moq: 15, stock: 160 },
  'embroidered-cushion-cover': { moq: 25, stock: 320 },
  'wooden-craft-box': { moq: 20, stock: 200 },
  'dhokra-brass-jewellery': { moq: 20, stock: 220 },
};

function roundToTen(value) {
  return Math.max(50, Math.round(value / 10) * 10);
}

export function getB2BDetails(product) {
  if (!product) {
    return {
      moq: 10,
      stock: 150,
      bulkAvailable: true,
      unitLabel: 'piece',
      bulkPricing: [],
    };
  }

  const override = B2B_OVERRIDES[product.id] || {};
  const moq = Number(product.moq) || override.moq || 20;
  const stock = Number(product.stock) || override.stock || 250;
  const base = Number(product.price) || 850;

  const bulkPricing = [
    { range: `1–${moq - 1} pieces`, price: base, note: 'Standard' },
    { range: `${moq}–49 pieces`, price: roundToTen(base * 0.96), note: 'Small batch' },
    { range: '50–99 pieces', price: roundToTen(base * 0.92), note: 'Wholesale' },
    { range: '100+ pieces', price: roundToTen(base * 0.88), note: 'Bulk tier' },
  ];

  return {
    moq,
    stock,
    bulkAvailable: product.bulkAvailable ?? true,
    unitLabel: product.unitLabel || 'piece',
    bulkPricing,
  };
}
