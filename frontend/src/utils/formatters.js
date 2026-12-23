/**
 * Formatting helpers for currency, counts, and localized labels.
 * Kept isolated so API-driven locale preferences can plug in later.
 */
export function formatINR(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatNumber(value) {
  return new Intl.NumberFormat('en-IN').format(value);
}
