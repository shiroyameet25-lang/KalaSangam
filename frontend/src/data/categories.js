/**
 * Centralized 12-category Indian artisan taxonomy for KalaSangam Marketplace.
 * Structured cleanly so backend API responses can replace this static list later.
 */
export const CATEGORIES = [
  {
    id: 'handloom-textiles',
    slug: 'handloom-textiles',
    name: 'Handloom & Textiles',
    shortName: 'Handloom',
    i18nKey: 'catalog.categories.handloom',
    description: 'Handwoven sarees, dupattas, stoles, shawls, and natural yardage from loom clusters across India.',
    icon: 'Layers',
    subcategories: [
      'Handwoven Sarees',
      'Dupattas',
      'Stoles',
      'Shawls',
      'Cotton Textiles',
      'Silk Textiles',
      'Home Textiles',
    ],
  },
  {
    id: 'embroidery-textile',
    slug: 'embroidery-textile',
    name: 'Embroidery & Textile Crafts',
    shortName: 'Embroidery',
    i18nKey: 'catalog.categories.embroidery',
    description: 'Kutch mirror work, Phulkari, Kantha, applique, and hand-embroidered textile accessories.',
    icon: 'Sparkles',
    subcategories: [
      'Kutch Embroidery',
      'Phulkari',
      'Kantha',
      'Mirror Work',
      'Applique',
      'Hand-Embroidered Bags',
      'Textile Decor',
    ],
  },
  {
    id: 'pottery-ceramics',
    slug: 'pottery-ceramics',
    name: 'Pottery & Ceramics',
    shortName: 'Pottery',
    i18nKey: 'catalog.categories.pottery',
    description: 'Terracotta vessels, Jaipur blue pottery, ceramic tableware, planters, vases, and festive diyas.',
    icon: 'Flame',
    subcategories: [
      'Terracotta',
      'Blue Pottery',
      'Ceramic Tableware',
      'Planters',
      'Vases',
      'Decorative Pottery',
      'Diyas',
    ],
  },
  {
    id: 'wood-crafts',
    slug: 'wood-crafts',
    name: 'Wood Crafts',
    shortName: 'Wood',
    i18nKey: 'catalog.categories.wood',
    description: 'Keepsake boxes, Channapatna toys, carved servingware, wooden sculptures, and kitchenware.',
    icon: 'Trees',
    subcategories: [
      'Wooden Boxes',
      'Toys',
      'Kitchenware',
      'Decorative Carving',
      'Servingware',
      'Wooden Sculptures',
      'Utility Crafts',
    ],
  },
  {
    id: 'metal-crafts',
    slug: 'metal-crafts',
    name: 'Metal Crafts',
    shortName: 'Metal',
    i18nKey: 'catalog.categories.metal',
    description: 'Dhokra lost-wax castings, hammered brassware, Kerala bell metal, and copper utility vessels.',
    icon: 'Hammer',
    subcategories: [
      'Dhokra',
      'Brassware',
      'Bell Metal',
      'Copper Crafts',
      'Metal Decor',
      'Metal Utensils',
    ],
  },
  {
    id: 'jewelry-accessories',
    slug: 'jewelry-accessories',
    name: 'Jewelry & Accessories',
    shortName: 'Jewelry',
    i18nKey: 'catalog.categories.jewelry',
    description: 'Handcrafted earrings, necklaces, bracelets, bangles, beaded and tribal jewelry, and brooches.',
    icon: 'Gem',
    subcategories: [
      'Earrings',
      'Necklaces',
      'Bracelets',
      'Bangles',
      'Beaded Jewelry',
      'Tribal Jewelry',
      'Hair Accessories',
      'Brooches',
    ],
  },
  {
    id: 'basketry-natural-fiber',
    slug: 'basketry-natural-fiber',
    name: 'Basketry & Natural Fiber',
    shortName: 'Basketry',
    i18nKey: 'catalog.categories.basketry',
    description: 'Bamboo baskets, cane picnic hampers, jute utility crafts, natural fiber bags, and woven mats.',
    icon: 'ShoppingBasket',
    subcategories: [
      'Bamboo Baskets',
      'Cane Baskets',
      'Storage Baskets',
      'Bamboo Decor',
      'Jute Crafts',
      'Natural Fiber Bags',
      'Mats',
    ],
  },
  {
    id: 'leather-traditional',
    slug: 'leather-traditional',
    name: 'Leather & Traditional Crafts',
    shortName: 'Leather',
    i18nKey: 'catalog.categories.leather',
    description: 'Vegetable-tanned leather bags, wallets, cotton-rag journals, and handmade traditional footwear.',
    icon: 'Briefcase',
    subcategories: [
      'Leather Bags',
      'Wallets',
      'Journals',
      'Footwear',
      'Traditional Leather Craft',
    ],
  },
  {
    id: 'paintings-art',
    slug: 'paintings-art',
    name: 'Paintings & Art',
    shortName: 'Paintings',
    i18nKey: 'catalog.categories.paintings',
    description: 'Original Madhubani, Warli, Pattachitra, Gond, miniature, folk, and contemporary craft canvas art.',
    icon: 'Palette',
    subcategories: [
      'Madhubani',
      'Warli',
      'Pattachitra',
      'Gond Art',
      'Miniature Art',
      'Folk Paintings',
      'Canvas Art',
    ],
  },
  {
    id: 'home-lifestyle',
    slug: 'home-lifestyle',
    name: 'Home & Lifestyle',
    shortName: 'Home Decor',
    i18nKey: 'catalog.categories.home',
    description: 'Handwoven cushions, table runners, pendant lamps, wall decor, kitchenware, and calm storage.',
    icon: 'Home',
    subcategories: [
      'Cushions',
      'Table Decor',
      'Lamps',
      'Wall Decor',
      'Kitchenware',
      'Storage',
      'Home Accessories',
    ],
  },
  {
    id: 'gifts-festive',
    slug: 'gifts-festive',
    name: 'Gifts & Festive',
    shortName: 'Gifts',
    i18nKey: 'catalog.categories.gifts',
    description: 'Curated gift sets, festive decor, clay diyas, embroidered torans, and corporate artisan hampers.',
    icon: 'Gift',
    subcategories: [
      'Gift Sets',
      'Festive Decor',
      'Diyas',
      'Torans',
      'Handmade Gifts',
      'Festival Crafts',
    ],
  },
  {
    id: 'traditional-regional',
    slug: 'traditional-regional',
    name: 'Traditional / Regional Crafts',
    shortName: 'Regional',
    i18nKey: 'catalog.categories.regional',
    description: 'Distinct regional handicrafts, tribal heritage pieces, folk crafts, and cultural utility items.',
    icon: 'Compass',
    subcategories: [
      'Regional Handicrafts',
      'Tribal Crafts',
      'Folk Crafts',
      'Traditional Utility Crafts',
      'Cultural Decor',
    ],
  },
];

// Legacy category aliases so existing links & filters never break
export const LEGACY_CATEGORY_ALIASES = {
  Textiles: 'Handloom & Textiles',
  Handloom: 'Handloom & Textiles',
  Embroidery: 'Embroidery & Textile Crafts',
  Pottery: 'Pottery & Ceramics',
  Woodcraft: 'Wood Crafts',
  'Wood Craft': 'Wood Crafts',
  'Metal Craft': 'Metal Crafts',
  Jewellery: 'Jewelry & Accessories',
  Jewelry: 'Jewelry & Accessories',
  Bamboo: 'Basketry & Natural Fiber',
  Leather: 'Leather & Traditional Crafts',
  Paintings: 'Paintings & Art',
  'Home Decor': 'Home & Lifestyle',
  Gifts: 'Gifts & Festive',
  Other: 'Traditional / Regional Crafts',
  Regional: 'Traditional / Regional Crafts',
};

export function resolveCategoryName(value) {
  if (!value || value === 'All' || value === 'All Crafts') return 'All';
  if (LEGACY_CATEGORY_ALIASES[value]) return LEGACY_CATEGORY_ALIASES[value];
  const byId = CATEGORIES.find((c) => c.id === value || c.slug === value);
  if (byId) return byId.name;
  const byName = CATEGORIES.find(
    (c) =>
      c.name.toLowerCase() === String(value).toLowerCase() ||
      c.shortName.toLowerCase() === String(value).toLowerCase()
  );
  return byName ? byName.name : value;
}

export function getCategoryByName(name) {
  const resolved = resolveCategoryName(name);
  return CATEGORIES.find((c) => c.name === resolved) || null;
}

export function getCategoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || null;
}

export const TOTAL_SUBCATEGORIES_COUNT = CATEGORIES.reduce(
  (sum, cat) => sum + cat.subcategories.length,
  0
);
