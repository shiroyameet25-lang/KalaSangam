import { ARTISANS, ARTISAN_MAP } from '../data/artisans';
import { PRODUCTS } from '../data/products';

/**
 * Artisan service enforcing strict separation between:
 * - Private account data (`artisanAccount`) — logged-in artisan only
 * - Public storefront profile (`artisanPublicProfile`) — marketplace buyers
 */

const BUSINESS_META_DEFAULTS = {
  'meera-devi': {
    businessName: 'Patel Handloom Collective',
    category: 'Handloom & Textiles',
    productionCapacity: '180–240 pieces / month',
    minimumOrderQuantity: 5,
    processingTime: '5–7 business days',
    rating: 4.9,
  },
  'rameshwar-prajapati': {
    businessName: 'Alwar Mitti Pottery Studio',
    category: 'Pottery & Ceramics',
    productionCapacity: '250–350 pieces / month',
    minimumOrderQuantity: 8,
    processingTime: '6–8 business days',
    rating: 4.8,
  },
  'bimala-das': {
    businessName: 'Barpeta Bamboo & Cane Guild',
    category: 'Basketry & Natural Fiber',
    productionCapacity: '220–300 pieces / month',
    minimumOrderQuantity: 5,
    processingTime: '5–7 business days',
    rating: 4.8,
  },
  'sukdev-karmakar': {
    businessName: 'Bastar Dhokra Foundry',
    category: 'Metal Crafts',
    productionCapacity: '80–120 pieces / month',
    minimumOrderQuantity: 3,
    processingTime: '8–12 business days',
    rating: 4.9,
  },
  'kiranben-rabari': {
    businessName: 'Bhuj Rabari Craft Studio',
    category: 'Embroidery & Textile Crafts',
    productionCapacity: '120–160 pieces / month',
    minimumOrderQuantity: 4,
    processingTime: '7–10 business days',
    rating: 4.9,
  },
  'devendra-kumawat': {
    businessName: 'Jaipur Blue Pottery House',
    category: 'Pottery & Ceramics',
    productionCapacity: '140–200 pieces / month',
    minimumOrderQuantity: 4,
    processingTime: '7–9 business days',
    rating: 4.9,
  },
};

const PRIVATE_KEYS = new Set([
  'email',
  'phone',
  'privateAddress',
  'address',
  'accountSettings',
  'password',
  'sales',
]);

export function getArtisanById(idOrSlug) {
  if (!idOrSlug) return null;
  if (ARTISAN_MAP[idOrSlug]) return ARTISAN_MAP[idOrSlug];
  return (
    ARTISANS.find(
      (a) => a.id === idOrSlug || a.slug === idOrSlug
    ) || null
  );
}

/**
 * Returns ONLY intentionally public storefront / business fields.
 * Explicitly excludes email, phone, privateAddress, accountSettings, and sales.
 */
export function getPublicArtisanProfile(idOrSlug) {
  const raw = getArtisanById(idOrSlug);
  if (!raw) return null;

  const ownedProducts = getProductsByArtisanId(raw.id);
  const meta = BUSINESS_META_DEFAULTS[raw.id] || {};
  const city = String(raw.location || '').split(',')[0].trim();
  const minMoq =
    meta.minimumOrderQuantity ??
    (ownedProducts.length
      ? Math.min(...ownedProducts.map((p) => Number(p.moq) || 1))
      : 5);
  const avgRating =
    meta.rating ??
    (ownedProducts.length
      ? Number(
          (
            ownedProducts.reduce((s, p) => s + (Number(p.rating) || 4.7), 0) /
            ownedProducts.length
          ).toFixed(1)
        )
      : 4.8);

  const profile = {
    artisanId: raw.id,
    id: raw.id,
    slug: raw.slug || raw.id,
    displayName: raw.name,
    shortName: raw.shortName || raw.name.split(' ')[0],
    initials: raw.initials,
    businessName: meta.businessName || `${raw.name} Craft Studio`,
    avatar: raw.avatar || null,
    heroImage: raw.heroImage || raw.cover || ownedProducts[0]?.images?.[0] || null,
    cover: raw.cover || raw.heroImage || ownedProducts[0]?.images?.[0] || null,
    accent: raw.accent || 'bg-[#1F3B34] text-[#FAF7F2]',
    craftSpecialization: raw.craft,
    category: meta.category || ownedProducts[0]?.category || 'Traditional Crafts',
    region: raw.region,
    state: raw.state,
    city,
    location: raw.location,
    publicBio: raw.intro || raw.about,
    craftStory: raw.story,
    specialties: Array.isArray(raw.specialties) ? [...raw.specialties] : [],
    sellingChannels: Array.isArray(raw.sellingChannels) ? [...raw.sellingChannels] : ['b2b', 'online', 'direct'],
    yearsOfExperience: raw.yearsOfExperience || 10,
    productionCapacity: meta.productionCapacity || '80–150 pieces / month',
    minimumOrderQuantity: minMoq,
    bulkOrdersSupported: true,
    customOrdersSupported: true,
    processingTime: meta.processingTime || '5–10 business days',
    rating: avgRating,
    productsCount: ownedProducts.length,
    publicContactEnabled: true,
    verified: Boolean(raw.verified),
  };

  for (const key of PRIVATE_KEYS) {
    delete profile[key];
  }

  return profile;
}

export function getProductsByArtisanId(artisanId) {
  if (!artisanId) return [];
  return PRODUCTS.filter(
    (product) => product.artisanId === artisanId
  );
}

export function getOrdersByArtisanId(artisanId, orders = []) {
  if (!artisanId || !Array.isArray(orders)) return [];
  return orders.filter((order) =>
    (order.items || []).some((item) => item.artisanId === artisanId)
  );
}

export function getAllPublicArtisanProfiles() {
  return ARTISANS.map((a) => getPublicArtisanProfile(a.id)).filter(Boolean);
}
