import {
  assertUniqueProductImages,
  validateProductImages,
} from './validateProductImages';

/**
 * Development-time marketplace catalog & image integrity validator.
 * Checks uniqueness of IDs, slugs, names, valid & unique image paths, category taxonomy,
 * pricing, MOQ, artisan assignment, and stock validity.
 */
export function validateCatalog(products = [], categories = [], artisans = []) {
  const imageReport = validateProductImages(products);
  const issues = {
    duplicateIds: [],
    duplicateSlugs: [],
    duplicateNames: [],
    missingImages: imageReport.missingImages.map((m) => m.slug || m.id),
    invalidImages: imageReport.brokenPaths.map((b) => ({ product: b.slug || b.id, path: b.path })),
    duplicatePrimaryImages: imageReport.duplicatePrimaryGroups,
    categoryFallbackImages: imageReport.categoryFallbackImages,
    missingCategory: [],
    invalidSubcategory: [],
    missingPrice: [],
    missingMoq: [],
    missingArtisan: [],
    invalidStock: [],
  };

  const ids = new Set();
  const slugs = new Set();
  const names = new Set();
  const catMap = new Map(categories.map((c) => [c.name, new Set(c.subcategories)]));
  const artisanIds = new Set(artisans.map((a) => a.id));

  for (const p of products) {
    if (!p.id || ids.has(p.id)) issues.duplicateIds.push(p.id || '(missing)');
    ids.add(p.id);

    if (!p.slug || slugs.has(p.slug)) issues.duplicateSlugs.push(p.slug || '(missing)');
    slugs.add(p.slug);

    const normName = String(p.name || '').trim().toLowerCase();
    if (!normName || names.has(normName)) issues.duplicateNames.push(p.name || '(missing)');
    names.add(normName);

    if (!p.category || !catMap.has(p.category)) {
      issues.missingCategory.push({ id: p.id, category: p.category });
    } else if (!catMap.get(p.category).has(p.subcategory)) {
      issues.invalidSubcategory.push({
        id: p.id,
        category: p.category,
        subcategory: p.subcategory,
      });
    }

    if (typeof p.price !== 'number' || p.price <= 0) {
      issues.missingPrice.push(p.id);
    }

    if (typeof p.moq !== 'number' || p.moq < 1) {
      issues.missingMoq.push(p.id);
    }

    if (!p.artisanId || !artisanIds.has(p.artisanId)) {
      issues.missingArtisan.push({ id: p.id, artisanId: p.artisanId });
    }

    const stock = typeof p.stock === 'number' ? p.stock : p.availableQuantity;
    if (typeof stock !== 'number' || stock < 0) {
      issues.invalidStock.push({ id: p.id, stock });
    }
  }

  const totalIssues = Object.values(issues).reduce((sum, list) => sum + list.length, 0);
  return { valid: totalIssues === 0, totalIssues, issues, imageReport };
}

export function warnIfInvalidCatalog(products, categories, artisans) {
  if (typeof import.meta === 'undefined' || !import.meta.env?.DEV) return;
  assertUniqueProductImages(products);
  const result = validateCatalog(products, categories, artisans);
  if (!result.valid) {
    console.warn(`[KalaSangam Catalog] Found ${result.totalIssues} integrity issue(s):`, result.issues);
  }
}
