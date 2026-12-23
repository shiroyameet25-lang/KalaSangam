/**
 * Strict product-image uniqueness & integrity validator for KalaSangam Marketplace.
 *
 * Enforces the hard rule for seeded marketplace listings:
 * - Every product owns its own explicit image array (`product.images`).
 * - No two seeded products may share the same primary image (or any image URL).
 * - No missing images, broken/unrecognized paths, or category-fallback paths.
 */

const VALID_PREFIXES = ['/images/products/', 'data:image/'];

function normalizePath(value) {
  return String(value || '').trim().replace(/\\/g, '/').toLowerCase();
}

export function isValidProductImagePath(src) {
  if (typeof src !== 'string') return false;
  const trimmed = src.trim();
  if (!trimmed) return false;
  return VALID_PREFIXES.some((prefix) => trimmed.startsWith(prefix));
}

export function validateProductImages(products = []) {
  const missingImages = [];
  const brokenPaths = [];
  const categoryFallbackImages = [];
  const primaryOwner = new Map(); // normalized path -> [{ id, slug, name, path }]
  const anyOwner = new Map();

  for (const product of products) {
    const label = {
      id: product.id || '(missing-id)',
      slug: product.slug || '(missing-slug)',
      name: product.name || '(unnamed)',
    };

    const images = Array.isArray(product.images)
      ? product.images.filter((v) => typeof v === 'string' && v.trim().length > 0)
      : [];

    if (images.length === 0) {
      missingImages.push(label);
      continue;
    }

    for (const rawPath of images) {
      if (!isValidProductImagePath(rawPath)) {
        brokenPaths.push({ ...label, path: rawPath });
      }
      if (/fallback|default|placeholder|generic|category/i.test(rawPath)) {
        categoryFallbackImages.push({ ...label, path: rawPath });
      }
    }

    const primaryRaw = images[0];
    const primaryKey = normalizePath(primaryRaw);
    if (!primaryOwner.has(primaryKey)) {
      primaryOwner.set(primaryKey, []);
    }
    primaryOwner.get(primaryKey).push({ ...label, path: primaryRaw });

    for (const imgPath of new Set(images.map(normalizePath))) {
      if (!anyOwner.has(imgPath)) {
        anyOwner.set(imgPath, []);
      }
      anyOwner.get(imgPath).push({ ...label, path: imgPath });
    }
  }

  const duplicatePrimaryGroups = [];
  for (const [normPath, owners] of primaryOwner.entries()) {
    if (owners.length > 1) {
      duplicatePrimaryGroups.push({
        image: owners[0].path,
        normalizedPath: normPath,
        products: owners.map(({ id, slug, name }) => ({ id, slug, name })),
      });
    }
  }

  const sharedAnyGroups = [];
  for (const [normPath, owners] of anyOwner.entries()) {
    if (owners.length > 1) {
      sharedAnyGroups.push({
        image: owners[0].path,
        normalizedPath: normPath,
        products: owners.map(({ id, slug, name }) => ({ id, slug, name })),
      });
    }
  }

  const duplicatePrimaryCount = duplicatePrimaryGroups.reduce(
    (sum, g) => sum + (g.products.length - 1),
    0
  );

  const uniquePrimaryImages = primaryOwner.size;
  const productsWithImages = products.length - missingImages.length;

  const valid =
    missingImages.length === 0 &&
    brokenPaths.length === 0 &&
    duplicatePrimaryGroups.length === 0 &&
    sharedAnyGroups.length === 0 &&
    categoryFallbackImages.length === 0 &&
    uniquePrimaryImages === products.length;

  return {
    valid,
    totalProducts: products.length,
    productsWithImages,
    uniquePrimaryImages,
    missingImages,
    brokenPaths,
    duplicatePrimaryCount,
    duplicatePrimaryGroups,
    sharedAnyGroups,
    categoryFallbackImages,
  };
}

export function formatProductImageReport(report) {
  const lines = [
    'Product Image Validation',
    `Total products: ${report.totalProducts}`,
    `Products with images: ${report.productsWithImages}`,
    `Unique primary images: ${report.uniquePrimaryImages}`,
    `Missing images: ${report.missingImages.length}`,
    `Broken paths: ${report.brokenPaths.length}`,
    `Duplicate primary images: ${report.duplicatePrimaryCount}`,
    `Category fallback images: ${report.categoryFallbackImages.length}`,
  ];

  for (const group of report.duplicatePrimaryGroups) {
    lines.push('DUPLICATE IMAGE:');
    for (const p of group.products) {
      lines.push(`  ${p.id} -> ${group.image}`);
    }
  }

  for (const m of report.missingImages) {
    lines.push(`MISSING IMAGE: ${m.id} (${m.slug})`);
  }

  for (const b of report.brokenPaths) {
    lines.push(`BROKEN PATH: ${b.id} -> ${b.path}`);
  }

  return lines.join('\n');
}

export const validateMarketplaceImages = validateProductImages;

export function assertUniqueProductImages(products = []) {
  if (typeof import.meta !== 'undefined' && import.meta.env && !import.meta.env.DEV) {
    return validateProductImages(products);
  }
  const report = validateProductImages(products);
  if (!report.valid) {
    console.error(`[KalaSangam Image Assertion Failed]\n${formatProductImageReport(report)}`);
  }
  return report;
}
