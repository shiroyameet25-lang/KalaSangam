import { COMPLEXITY_OPTIONS, QUALITY_OPTIONS } from '../data/dummyData';

/**
 * Computes live catalog price benchmarks (min / avg / max / median) from active
 * KalaSangam products matching the selected category (and region when enough samples exist).
 * Never invents numbers when the catalog pool is empty.
 */
export function computeCatalogBenchmark(selectedProduct, allProducts = []) {
  if (!Array.isArray(allProducts) || allProducts.length === 0) return null;

  const targetCat = String(selectedProduct?.categoryId || selectedProduct?.category || '').toLowerCase();
  const targetRegion = String(selectedProduct?.region || '').toLowerCase();

  let pool = targetCat
    ? allProducts.filter(
        (p) =>
          p.price > 0 &&
          (String(p.categoryId || '').toLowerCase() === targetCat ||
            String(p.category || '').toLowerCase() === targetCat)
      )
    : [];

  let basisLabel = `${pool.length} live listing${pool.length === 1 ? '' : 's'} in ${selectedProduct?.category || 'this category'}`;

  if (targetRegion && pool.length > 0) {
    const regional = pool.filter((p) => String(p.region || '').toLowerCase() === targetRegion);
    if (regional.length >= 3) {
      pool = regional;
      basisLabel = `${pool.length} live listings in ${selectedProduct?.category} (${selectedProduct?.region})`;
    }
  }

  if (pool.length === 0) {
    pool = allProducts.filter((p) => p.price > 0);
    basisLabel = `${pool.length} active marketplace listings`;
  }

  if (pool.length === 0) return null;

  const prices = pool.map((p) => Number(p.price)).sort((a, b) => a - b);
  const low = prices[0];
  const high = prices[prices.length - 1];
  const avg = Math.round(prices.reduce((sum, v) => sum + v, 0) / prices.length);
  const median = prices[Math.floor(prices.length / 2)];
  return { low, high, avg, median, sampleCount: prices.length, basisLabel };
}

/**
 * Transparent cost-plus pricing estimate blended with live catalog benchmarks when available.
 * Never claims a guaranteed external market price.
 */
export function computeTransparentRecommendation(totalCost, qualityId = 'standard', complexityId = 'moderate', benchmark = null) {
  const safeCost = Math.max(Number(totalCost) || 0, 0);
  if (safeCost <= 0) return null;

  const qualityMult = QUALITY_OPTIONS.find((q) => q.id === qualityId)?.multiplier || 1;
  const complexityMult = COMPLEXITY_OPTIONS.find((c) => c.id === complexityId)?.multiplier || 1;

  const costPlusTarget = safeCost * 1.42 * qualityMult * complexityMult;
  const blended = benchmark?.avg
    ? costPlusTarget * 0.65 + benchmark.avg * 0.35
    : costPlusTarget;

  const recommended = Math.max(Math.ceil(safeCost * 1.1), Math.round(blended / 25) * 25);
  const step = Math.max(50, Math.round((recommended * 0.14) / 25) * 25);

  const belowMarket = Math.max(safeCost, recommended - step * 2);
  const competitive = Math.max(safeCost, recommended - step);
  const premium = recommended + step;
  const high = recommended + step * 2;

  return {
    recommended,
    rangeMin: competitive,
    rangeMax: premium,
    marketLow: benchmark?.low ?? null,
    marketHigh: benchmark?.high ?? null,
    marketAvg: benchmark?.avg ?? null,
    sampleCount: benchmark?.sampleCount ?? 0,
    basisLabel: benchmark?.basisLabel || 'cost-plus calculation (no catalog samples yet)',
    bands: [
      { key: 'below', label: 'Below Cost-Plus', value: Math.round(belowMarket) },
      { key: 'competitive', label: 'Competitive', value: Math.round(competitive) },
      { key: 'recommended', label: 'Suggested', value: recommended },
      { key: 'premium', label: 'Premium', value: Math.round(premium) },
      { key: 'high', label: 'High', value: Math.round(high) },
    ],
  };
}
