/**
 * Shared route-chunk loaders & selective hover/focus prefetch helper.
 * Only high-priority routes are prefetched on user intent (hover/focus) —
 * never preloading the entire app bundle at startup.
 */

export const routeLoaders = {
  landing: () => import('../pages/LandingPage'),
  loginChoice: () => import('../pages/LoginChoice'),
  artisanLogin: () => import('../pages/ArtisanLogin'),
  buyerLogin: () => import('../pages/BuyerLogin'),
  artisanSignup: () => import('../pages/ArtisanSignup'),
  buyerSignup: () => import('../pages/BuyerSignup'),
  dashboard: () => import('../pages/Dashboard'),
  myProducts: () => import('../pages/MyProducts'),
  addProduct: () => import('../pages/AddProduct'),
  aiImageStudio: () => import('../pages/AIImageStudio'),
  autoCataloger: () => import('../pages/AutoCataloger'),
  pricingAssistant: () => import('../pages/PricingAssistant'),
  privateArtisanProfile: () => import('../pages/PrivateArtisanProfile'),
  publicArtisanProfile: () => import('../pages/PublicArtisanProfile'),
  buyerProfileHub: () => import('../pages/BuyerProfileHub'),
  buyerDeals: () => import('../pages/BuyerDeals'),
  artisanOffers: () => import('../pages/ArtisanOffers'),
  buyerSaved: () => import('../pages/BuyerSaved'),
  buyerOrders: () => import('../pages/BuyerOrders'),
  marketplace: () => import('../pages/Marketplace'),
  productDetails: () => import('../pages/ProductDetails'),
  cart: () => import('../pages/CartPage'),
  checkout: () => import('../pages/CheckoutPage'),
  orderDetails: () => import('../pages/OrderDetailsPage'),
  notFound: () => import('../pages/NotFound'),
};

const prefetched = new Set();

function runPrefetch(key) {
  if (!key || prefetched.has(key) || !routeLoaders[key]) return;
  prefetched.add(key);
  routeLoaders[key]().catch(() => {
    prefetched.delete(key);
  });
}

export function prefetchRoute(pathname) {
  if (!pathname || typeof pathname !== 'string') return;
  const clean = pathname.split('#')[0].split('?')[0];
  if (clean === '/marketplace') return runPrefetch('marketplace');
  if (clean.startsWith('/marketplace/product/')) return runPrefetch('productDetails');
  if (clean.startsWith('/buyer/profile/orders') || clean === '/orders') return runPrefetch('buyerOrders');
  if (clean.startsWith('/buyer/profile/deals') || clean === '/my-deals') return runPrefetch('buyerDeals');
  if (clean.startsWith('/buyer/profile')) return runPrefetch('buyerProfileHub');
  if (clean === '/buyer/cart' || clean === '/cart') return runPrefetch('cart');
  if (clean === '/dashboard') return runPrefetch('dashboard');
  if (clean.startsWith('/artisan/profile')) return runPrefetch('privateArtisanProfile');
  if (clean.startsWith('/artisan/')) return runPrefetch('publicArtisanProfile');
  if (clean === '/my-products') return runPrefetch('myProducts');
  if (clean === '/add-product') return runPrefetch('addProduct');
  if (clean === '/buyer-offers') return runPrefetch('artisanOffers');
  if (clean === '/ai-image-studio') return runPrefetch('aiImageStudio');
  if (clean === '/auto-cataloger') return runPrefetch('autoCataloger');
  if (clean === '/pricing-assistant') return runPrefetch('pricingAssistant');
}
