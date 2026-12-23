/**
 * Persistent Cart service backed by localStorage key `kalasangam_cart`.
 * Survives page refresh, navigation, and login/logout cycles.
 */

export const CART_STORAGE_KEY = 'kalasangam_cart';
export const CHECKOUT_DRAFT_KEY = 'kalasangam_checkout_draft_v1';

export function readCart() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeCart(items) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore storage errors
  }
}

export function readCheckoutDraft() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(CHECKOUT_DRAFT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function writeCheckoutDraft(draft) {
  if (typeof window === 'undefined') return;
  try {
    if (!draft) {
      window.localStorage.removeItem(CHECKOUT_DRAFT_KEY);
    } else {
      window.localStorage.setItem(CHECKOUT_DRAFT_KEY, JSON.stringify(draft));
    }
  } catch {
    // ignore
  }
}

/**
 * Group enriched cart items by artisan for clear multi-artisan B2B checkout.
 */
export function groupCartByArtisan(items = []) {
  const map = new Map();
  for (const item of items) {
    const key = item.artisanId || 'unknown';
    if (!map.has(key)) {
      map.set(key, {
        artisanId: key,
        artisanName: item.artisanName || 'KalaSangam Artisan',
        items: [],
        artisanSubtotal: 0,
      });
    }
    const group = map.get(key);
    group.items.push(item);
    group.artisanSubtotal += Number(item.subtotal) || 0;
  }
  return Array.from(map.values());
}
