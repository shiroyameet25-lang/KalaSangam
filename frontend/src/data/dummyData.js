import { MEDIA } from './media';
import { CATEGORIES, TOTAL_SUBCATEGORIES_COUNT } from './categories';
import { ARTISANS, ARTISAN_MAP, ARTISAN_REGIONS, getArtisanBySlug } from './artisans';
import { PRODUCTS, FEATURED_PRODUCTS, TRENDING_PRODUCTS, getProductById } from './products';

export { MEDIA, CATEGORIES, ARTISANS, ARTISAN_REGIONS, PRODUCTS, FEATURED_PRODUCTS, TRENDING_PRODUCTS };

const heroCraftImg = MEDIA.heroCraft;
const artisanHandsImg = MEDIA.artisanHands;
const productPotteryImg = MEDIA.productPottery;
const productTextileImg = MEDIA.productTextile;
const productBrassImg = MEDIA.productBrass;
const productDupattaImg = MEDIA.productDupatta;
const productClayPotImg = MEDIA.productClayPot;
const productWallArtImg = MEDIA.productWallArt;
const productBasketImg = MEDIA.productBasket;

export const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Features', to: '/#features', hash: 'features' },
  { label: 'Marketplace', to: '/marketplace' },
  { label: 'About', to: '/#about', hash: 'about' },
];

export const HERO_STATS = [
  { value: '12+', label: 'Indian Languages' },
  { value: '45 sec', label: 'Photo to Listing' },
  { value: '38%', label: 'Higher Artisan Margin' },
];

export const MULTILINGUAL_SAMPLES = {
  en: {
    code: 'EN',
    label: 'English',
    title: 'Jaipur Blue Pottery Floral Vase',
    subtitle: 'Hand-painted quartz ceramic · 9-inch heirloom piece',
    tags: ['Blue Pottery', 'Home Decor', 'Handmade'],
    dir: 'ltr',
  },
  hi: {
    code: 'हिं',
    label: 'हिन्दी',
    title: 'जयपुर ब्लू पॉटरी फूलदान',
    subtitle: 'हाथ से चित्रित क्वार्ट्ज़ सिरेमिक · 9 इंच कलाकृति',
    tags: ['ब्लू पॉटरी', 'गृह सज्जा', 'हस्तनिर्मित'],
    dir: 'ltr',
  },
  gu: {
    code: 'ગુ',
    label: 'ગુજરાતી',
    title: 'જયપુર બ્લુ પોટરી ફૂલદાની',
    subtitle: 'હાથથી ચિત્રિત સિરામિક · 9 ઇંચ હસ્તકલા',
    tags: ['બ્લુ પોટરી', 'ઘર સજાવટ', 'હસ્તનિર્મિત'],
    dir: 'ltr',
  },
};

export const CORE_FEATURES = [
  {
    id: 'image-studio',
    eyebrow: '01 · Visual Polish',
    title: 'AI Image Studio',
    description:
      'Turn a casual phone photo from your workshop into a clean, studio-lit catalogue photograph — removing cluttered backgrounds while preserving authentic hand-made texture.',
    highlights: [
      'One-tap soft daylight enhancement',
      'Museum-grade neutral backdrops',
      'Keeps genuine glaze, weave & patina intact',
    ],
    ctaLabel: 'Open Image Studio',
    ctaTo: '/ai-image-studio',
    accent: 'terracotta',
  },
  {
    id: 'auto-cataloger',
    eyebrow: '02 · Speak Your Language',
    title: 'Multilingual Auto-Cataloger',
    description:
      'Describe your craft in voice or simple text in Hindi, Gujarati, Tamil, or Bengali. KalaSangam crafts buyer-ready titles, craft stories, care notes, and search tags across languages.',
    highlights: [
      'Voice-first input for effortless listing',
      'Auto-translates to English & 12+ languages',
      'Export-ready marketplace SEO tags',
    ],
    ctaLabel: 'Try Auto-Cataloger',
    ctaTo: '/auto-cataloger',
    accent: 'forest',
  },
  {
    id: 'pricing-assistant',
    eyebrow: '03 · Fair Value',
    title: 'Smart Pricing Assistant',
    description:
      'Stop underpricing hours of skill. Compare material cost, handcraft time, and live market benchmarks to receive transparent retail, wholesale, and export price ranges.',
    highlights: [
      'Protects fair wages & artisan margin',
      'Retail vs. wholesale band guidance',
      'Seasonal demand & craft cluster insights',
    ],
    ctaLabel: 'Explore Pricing Guide',
    ctaTo: '/pricing-assistant',
    accent: 'zari',
  },
];

export const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Create Product',
    shortDesc: 'Snap a quick phone photo and speak a few words about your craft.',
    detail: 'Works in your native language with big, simple guided controls.',
    iconName: 'Camera',
  },
  {
    step: '02',
    title: 'Enhance',
    shortDesc: 'Clean lighting and soft neutral backdrops appear in seconds.',
    detail: 'Every brushstroke, thread, and chisel mark stays true to life.',
    iconName: 'Sparkles',
  },
  {
    step: '03',
    title: 'Generate Catalog',
    shortDesc: 'Get clear titles, heritage stories, tags, and a fair price range.',
    detail: 'Multilingual listings ready for Indian & international buyers.',
    iconName: 'Languages',
  },
  {
    step: '04',
    title: 'Get Market Ready',
    shortDesc: 'Publish directly to the KalaSangam marketplace or share a link.',
    detail: 'Ready for WhatsApp catalogs, ONDC, craft expos, and retail stores.',
    iconName: 'Store',
  },
];

export const IMPACT_METRICS = [
  {
    id: 'artisans',
    value: 14800,
    suffix: '+',
    label: 'Artisans Onboarded',
    sublabel: 'Across 18 traditional craft clusters',
  },
  {
    id: 'products',
    value: 92400,
    suffix: '+',
    label: 'Products Catalogued',
    sublabel: 'Studio-enhanced & multilingual listings',
  },
  {
    id: 'markets',
    value: 34,
    suffix: '',
    label: 'Markets Reached',
    sublabel: 'Domestic hubs & global buyer networks',
  },
  {
    id: 'time-saved',
    value: 82,
    suffix: '%',
    label: 'Average Time Saved',
    sublabel: 'From 45 minutes down to under 2 minutes',
  },
];

export const CURATED_SHOWCASE_PRODUCTS = [
  {
    id: 'jaipur-blue-pottery-vase',
    title: 'Jaipur Blue Pottery Floral Vase',
    artisan: 'Rameshwar Prajapati',
    cluster: 'Jaipur, Rajasthan',
    category: 'Ceramics',
    price: 2450,
    comparePrice: 2800,
    language: 'HI → EN',
    image: productPotteryImg,
    badge: 'GI Heritage',
  },
  {
    id: 'chanderi-zari-stole',
    title: 'Terracotta Silk Zari Stole',
    artisan: 'Meera Devi Bunkar',
    cluster: 'Chanderi, MP',
    category: 'Handloom',
    price: 3850,
    comparePrice: 4400,
    language: 'HI → EN',
    image: productTextileImg,
    badge: 'Handwoven',
  },
  {
    id: 'hammered-brass-urli',
    title: 'Hammered Brass Urli & Dhokra Pair',
    artisan: 'Sukdev Karmakar',
    cluster: 'Bastar, Chhattisgarh',
    category: 'Metalcraft',
    price: 4600,
    comparePrice: 5200,
    language: 'EN · HI',
    image: productBrassImg,
    badge: 'Master Artisan',
  },
];

export const TRUST_CLUSTERS = [
  'Jaipur Blue Pottery',
  'Chanderi Handlooms',
  'Kutch Ajrakh',
  'Bastar Dhokra',
  'Banarasi Silk',
  'Moradabad Brass',
];

export const ARTISAN_STORY = {
  quote:
    'Earlier I spent half a day explaining my blue pottery prices on phone messages. Now one photograph gives me clean images, English details, and a fair price I feel proud to share.',
  name: 'Rameshwar Prajapati',
  role: 'Third-generation potter · Jaipur Cluster',
  statLabel: 'Listing speed',
  statValue: 'Under 2 min',
};

/* -------------------------------------------------------------------------- */
/* Artisan Dashboard Data (placeholder state for future API integration)      */
/* -------------------------------------------------------------------------- */

export const ARTISAN_PROFILE = {
  name: 'Meera Devi Bunkar',
  shortName: 'Meera Devi',
  initials: 'MD',
  slug: 'meera-devi',
  cluster: 'Chanderi, Madhya Pradesh',
};

export const DASHBOARD_NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', to: '/dashboard', icon: 'LayoutDashboard', group: 'main' },
  { id: 'products', label: 'My Products', to: '/my-products', icon: 'Package', group: 'main' },
  {
    id: 'add-product',
    label: 'Add Product',
    to: '/add-product',
    icon: 'PlusCircle',
    group: 'main',
    accent: 'terracotta',
    badge: 'New',
  },
  {
    id: 'buyer-offers',
    label: 'Buyer Offers',
    to: '/buyer-offers',
    icon: 'Handshake',
    group: 'main',
    badge: 'B2B',
  },
  { id: 'studio', label: 'AI Image Studio', to: '/ai-image-studio', icon: 'Sparkles', group: 'ai' },
  { id: 'cataloger', label: 'Auto Cataloger', to: '/auto-cataloger', icon: 'Languages', group: 'ai' },
  { id: 'pricing', label: 'Pricing Assistant', to: '/pricing-assistant', icon: 'Calculator', group: 'ai' },
  { id: 'marketplace', label: 'Marketplace', to: '/marketplace', icon: 'Compass', group: 'main' },
  { id: 'profile', label: 'Profile', to: '/artisan/profile', icon: 'User', group: 'account' },
  { id: 'settings', label: 'Settings', to: '/artisan/profile/settings', icon: 'Settings', group: 'account' },
];

export const DASHBOARD_NOTIFICATIONS = [
  {
    id: 'n1',
    title: 'Your Handwoven Cotton Dupatta received 14 new buyer views',
    time: '12 min ago',
  },
  {
    id: 'n2',
    title: 'AI Image Studio finished enhancing Traditional Clay Pot',
    time: '1 hour ago',
  },
  {
    id: 'n3',
    title: 'High demand alert: Handmade Home Decor in Bengaluru & Delhi',
    time: 'Yesterday',
  },
];

export const DASHBOARD_STATS = [
  {
    id: 'total-products',
    label: 'Total Products',
    value: 24,
    trend: '+4 this month',
    subtext: 'Across 4 craft categories',
    icon: 'Package',
    tone: 'terracotta',
  },
  {
    id: 'published-products',
    label: 'Published Products',
    value: 19,
    trend: '79% live',
    subtext: '5 drafts ready to review',
    icon: 'Store',
    tone: 'forest',
  },
  {
    id: 'catalog-views',
    label: 'Catalog Views',
    value: 1840,
    trend: '+28%',
    subtext: 'Visits in the last 30 days',
    icon: 'Eye',
    tone: 'zari',
  },
  {
    id: 'market-opportunities',
    label: 'Market Opportunities',
    value: 7,
    trend: '3 trending',
    subtext: 'Matched to your craft style',
    icon: 'Compass',
    tone: 'neutral',
  },
];

export const AI_ASSISTANT_TOOLS = [
  {
    id: 'ai-image-studio',
    title: 'AI Image Studio',
    tag: 'Visual Polish',
    description: 'Make your product photos marketplace-ready.',
    cta: 'Enhance Image',
    to: '/ai-image-studio',
    icon: 'Sparkles',
    tone: 'terracotta',
  },
  {
    id: 'auto-cataloger',
    title: 'Auto Cataloger',
    tag: 'Multilingual',
    description: 'Turn your product details into professional listings.',
    cta: 'Create Catalog',
    to: '/auto-cataloger',
    icon: 'Languages',
    tone: 'forest',
  },
  {
    id: 'smart-pricing',
    title: 'Smart Pricing',
    tag: 'Fair Margin',
    description: 'Get a competitive price suggestion for your products.',
    cta: 'Check Price',
    to: '/pricing-assistant',
    icon: 'Calculator',
    tone: 'zari',
  },
];

export const RECENT_PRODUCTS = [
  {
    id: 'handwoven-cotton-dupatta',
    name: 'Handwoven Cotton Dupatta',
    category: 'Handloom Textile',
    price: 1850,
    status: 'Published',
    dateAdded: '17 Dec 2026',
    image: productDupattaImg,
  },
  {
    id: 'traditional-clay-pot',
    name: 'Traditional Clay Pot',
    category: 'Terracotta Pottery',
    price: 920,
    status: 'AI Enhanced',
    dateAdded: '15 Dec 2026',
    image: productClayPotImg,
  },
  {
    id: 'embroidered-wall-art',
    name: 'Embroidered Wall Art',
    category: 'Home Decor',
    price: 2650,
    status: 'Needs Review',
    dateAdded: '12 Dec 2026',
    image: productWallArtImg,
  },
  {
    id: 'handmade-bamboo-basket',
    name: 'Handmade Bamboo Basket',
    category: 'Eco Craft',
    price: 1180,
    status: 'Draft',
    dateAdded: '09 Dec 2026',
    image: productBasketImg,
  },
];

export const CATALOG_READINESS = {
  percentage: 82,
  label: 'Product Catalog Completion',
  subtitle: 'Finish one quick step to publish your Embroidered Wall Art.',
  checklist: [
    { id: 'image', label: 'Product image uploaded', done: true },
    { id: 'description', label: 'Description generated', done: true },
    { id: 'price', label: 'Price added', done: true },
    { id: 'listing', label: 'Marketplace listing pending', done: false },
  ],
  nextAction: {
    label: 'Complete Pending Listing',
    to: '/auto-cataloger',
  },
};

export const MARKET_OPPORTUNITIES = [
  {
    id: 'home-decor',
    title: 'Handmade Home Decor',
    subtitle: 'High demand this month',
    badge: 'High Demand',
    buyers: '140+ active buyers',
    icon: 'Flame',
    tone: 'terracotta',
    to: '/marketplace',
  },
  {
    id: 'traditional-textiles',
    title: 'Traditional Textiles',
    subtitle: 'Growing buyer interest',
    badge: 'Trending',
    buyers: '95+ boutique stores',
    icon: 'Sparkles',
    tone: 'zari',
    to: '/marketplace',
  },
  {
    id: 'eco-crafts',
    title: 'Eco-friendly Crafts',
    subtitle: 'New marketplace opportunity',
    badge: 'New Channel',
    buyers: '60+ corporate gifters',
    icon: 'Leaf',
    tone: 'forest',
    to: '/marketplace',
  },
];

/* -------------------------------------------------------------------------- */
/* Add Product Screen Data (static options & AI UI placeholders)              */
/* -------------------------------------------------------------------------- */

export const ADD_PRODUCT_STEPS = [
  { id: 1, key: 'details', label: 'Product Details', short: 'Details' },
  { id: 2, key: 'images', label: 'Images', short: 'Photos' },
  { id: 3, key: 'pricing', label: 'Pricing', short: 'Pricing' },
  { id: 4, key: 'review', label: 'Review', short: 'Review' },
];

export const PRODUCT_CATEGORIES = [
  'Textiles',
  'Pottery',
  'Woodcraft',
  'Bamboo Craft',
  'Jewellery',
  'Home Decor',
  'Painting',
  'Other',
];

export const CRAFT_TYPE_SUGGESTIONS = [
  'Handwoven',
  'Hand-painted',
  'Hand-carved',
  'Handmade',
];

export const MARKETPLACE_CHANNELS = [
  {
    id: 'government',
    title: 'Government Marketplace',
    description: 'Reach institutional buyers, GeM & state emporiums.',
    icon: 'Landmark',
    tag: 'Verified',
  },
  {
    id: 'b2b',
    title: 'B2B Buyers',
    description: 'Bulk orders from boutiques, hotels & retail stores.',
    icon: 'Building2',
    tag: 'Bulk',
  },
  {
    id: 'online',
    title: 'Online Marketplace',
    description: 'List across curated craft stores & ONDC networks.',
    icon: 'Globe',
    tag: 'Wide Reach',
  },
  {
    id: 'direct',
    title: 'Direct Buyers',
    description: 'Share clean WhatsApp catalogs with your customers.',
    icon: 'MessageCircleHeart',
    tag: '0% Fee',
  },
];

export const SAMPLE_UPLOAD_PRESETS = [
  { id: 'sample-dupatta', name: 'cotton-dupatta-front.jpg', url: productDupattaImg },
  { id: 'sample-clay', name: 'terracotta-detail.jpg', url: productClayPotImg },
];

export const AI_CATALOG_PLACEHOLDER = {
  title: 'Handwoven Cotton Dupatta',
  description:
    'Carefully woven by hand on a traditional wooden loom using breathable cotton yarn and soft earthy borders. Finished with hand-twisted tassels — ideal for everyday elegance and festive gifting.',
  tags: ['Handmade', 'Cotton', 'Traditional', 'Indian Craft'],
  seoKeywords: [
    'Cotton Dupatta',
    'Handwoven Textile',
    'Traditional Indian Craft',
  ],
};

/* -------------------------------------------------------------------------- */
/* AI Image Studio Data (frontend simulation & UI placeholders)               */
/* -------------------------------------------------------------------------- */

export const STUDIO_SAMPLE_IMAGES = [
  {
    id: 'sample-vase',
    name: 'jaipur-blue-pottery.jpg',
    label: 'Blue Pottery',
    url: productPotteryImg,
    resolution: '1600 × 1600 px',
    size: '524 KB',
  },
  {
    id: 'sample-dupatta',
    name: 'handwoven-dupatta.jpg',
    label: 'Cotton Dupatta',
    url: productDupattaImg,
    resolution: '1600 × 1600 px',
    size: '624 KB',
  },
  {
    id: 'sample-clay',
    name: 'terracotta-clay-pot.jpg',
    label: 'Clay Pot',
    url: productClayPotImg,
    resolution: '1600 × 1600 px',
    size: '520 KB',
  },
  {
    id: 'sample-wall-art',
    name: 'kutch-wall-art.jpg',
    label: 'Wall Art',
    url: productWallArtImg,
    resolution: '1600 × 1600 px',
    size: '846 KB',
  },
];

export const ENHANCEMENT_OPTIONS = [
  {
    id: 'lighting',
    title: 'Improve Lighting',
    description: 'Balance brightness, shadows and exposure.',
    icon: 'SunMedium',
    defaultOn: true,
  },
  {
    id: 'details',
    title: 'Enhance Details',
    description: 'Make product details clearer and sharper.',
    icon: 'Sparkles',
    defaultOn: true,
  },
  {
    id: 'ecommerce',
    title: 'E-commerce Ready',
    description: 'Optimize the image for online marketplaces.',
    icon: 'BadgeCheck',
    defaultOn: false,
  },
];

export const BACKGROUND_OPTIONS = [
  {
    id: 'original',
    label: 'Original',
    description: 'Keep the original background',
    swatch: 'original',
  },
  {
    id: 'white',
    label: 'Clean White',
    description: 'Marketplace-style white',
    swatch: 'white',
  },
  {
    id: 'neutral',
    label: 'Soft Neutral',
    description: 'Warm minimal studio tone',
    swatch: 'neutral',
  },
];

export const STUDIO_PROCESSING_STAGES = [
  'Correcting lighting',
  'Optimizing details',
  'Preparing marketplace image',
];

export const MARKETPLACE_PRESETS = [
  {
    id: 'standard',
    title: 'Standard Product',
    ratio: '4 : 3',
    aspectClass: 'aspect-[4/3]',
    use: 'Store listings',
  },
  {
    id: 'square',
    title: 'Marketplace Square',
    ratio: '1 : 1',
    aspectClass: 'aspect-square',
    use: 'Amazon, ONDC',
  },
  {
    id: 'social',
    title: 'Social Media',
    ratio: '4 : 5',
    aspectClass: 'aspect-[4/5]',
    use: 'Instagram & WhatsApp',
  },
  {
    id: 'catalog',
    title: 'B2B Catalog',
    ratio: '16 : 10',
    aspectClass: 'aspect-[16/10]',
    use: 'Lookbooks & decks',
  },
];

export const PHOTOGRAPHY_TIPS = [
  'Use natural daylight near a window',
  'Keep the product centered in frame',
  'Avoid cluttered or busy backgrounds',
  'Capture 2–3 angles of fine details',
];

/* -------------------------------------------------------------------------- */
/* AI Auto-Cataloger Data (frontend simulation & multilingual placeholders)   */
/* -------------------------------------------------------------------------- */

export const CATALOGER_LANGUAGES = [
  { id: 'gu', label: 'Gujarati', native: 'ગુજરાતી', code: 'GU', featured: true },
  { id: 'hi', label: 'Hindi', native: 'हिन्दी', code: 'HI', featured: true },
  { id: 'mr', label: 'Marathi', native: 'मराठी', code: 'MR' },
  { id: 'bn', label: 'Bengali', native: 'বাংলা', code: 'BN' },
  { id: 'ta', label: 'Tamil', native: 'தமிழ்', code: 'TA' },
  { id: 'te', label: 'Telugu', native: 'తెలుగు', code: 'TE' },
  { id: 'kn', label: 'Kannada', native: 'ಕನ್ನಡ', code: 'KN' },
  { id: 'ml', label: 'Malayalam', native: 'മലയാളം', code: 'ML' },
  { id: 'pa', label: 'Punjabi', native: 'ਪੰਜਾਬੀ', code: 'PA' },
  { id: 'en', label: 'English', native: 'English', code: 'EN' },
];

export const CATALOGER_INITIAL_PRODUCT = {
  name: 'Handwoven Silk Saree',
  category: 'Textiles',
  material: 'Silk',
  craftType: 'Handwoven',
  price: '',
};

export const FOLLOW_UP_QUESTIONS = [
  {
    id: 'material',
    question: 'What material is used?',
    placeholder: 'Type or speak in your language…',
    sampleByLang: {
      gu: 'શુદ્ધ રેશમ',
      hi: 'शुद्ध रेशम',
      mr: 'शुद्ध कापूस',
      ta: 'இயற்கை பருத்தி',
      en: 'Silk',
    },
  },
  {
    id: 'size',
    question: 'What is the approximate size?',
    placeholder: 'e.g. 5.5m × 1.1m',
    sampleByLang: {
      gu: '5.5 મીટર લાંબી',
      hi: '5.5 मीटर लंबा',
      mr: '2.25 मीटर लांब',
      ta: '5.5 மீட்டர் நீளம்',
      en: '5.5m × 1.1m',
    },
  },
  {
    id: 'time',
    question: 'How long does it take to make?',
    placeholder: 'e.g. 4–5 days',
    sampleByLang: {
      gu: '4–5 દિવસ લાગે છે',
      hi: '4–5 दिन लगते हैं',
      mr: '2–3 दिवस लागतात',
      ta: '3–4 நாட்கள்',
      en: '4–5 days',
    },
  },
  {
    id: 'special',
    question: 'What makes this product special?',
    placeholder: 'e.g. Handwoven pattern, takes careful work',
    sampleByLang: {
      gu: 'સંપૂર્ણ હાથથી વણેલી પરંપરાગત ડિઝાઇન',
      hi: 'पूरी तरह हाथ से बुनी पारंपरिक डिज़ाइन',
      mr: 'हाताने केलेली साधी आणि टिकाऊ वीण',
      ta: 'கையால் நெய்யப்பட்ட பாரம்பரிய வடிவமைப்பு',
      en: 'Carefully handwoven with traditional pattern',
    },
  },
];

/**
 * Meaning-preserving, grounded multilingual artisan demo examples.
 * Never invents certifications, awards, prices, reviews, or unmentioned origins.
 */
export const MULTILINGUAL_ARTISAN_EXAMPLES = {
  gu: {
    originalLanguage: 'Gujarati',
    originalText:
      'આ સાડી મેં હાથથી વણી છે, રેશમની છે અને બનાવવામાં ઘણો સમય લાગ્યો છે.',
    englishTitle: 'Handwoven Silk Saree',
    englishDescription:
      'Handwoven silk saree crafted with traditional weaving techniques. Each piece requires significant time and craftsmanship, reflecting the artisan’s skill and attention to detail.',
    hindiTitle: 'हाथ से बुनी रेशमी साड़ी',
    hindiDescription:
      'पारंपरिक बुनाई तकनीक से हाथ द्वारा तैयार की गई रेशमी साड़ी। इसे बनाने में काफी समय और बारीक मेहनत लगती है, जो कारीगर के कौशल और ध्यान को दर्शाती है।',
    originalTitle: 'હાથથી વણેલી રેશમી સાડી',
    category: 'Textiles',
    materials: 'Silk',
    craftType: 'Handwoven',
    highlights: [
      'Handwoven silk fabric',
      'Traditional weaving technique',
      'Requires significant making time',
      'Careful attention to detail',
    ],
    hindiHighlights: [
      'हाथ से बुना रेशमी कपड़ा',
      'पारंपरिक बुनाई तकनीक',
      'बनाने में लगने वाला विशेष समय',
      'बारीक और सधी हुई कारीगरी',
    ],
    originalHighlights: [
      'હાથથી વણેલું રેશમ',
      'પરંપરાગત વણાટ પદ્ધતિ',
      'બનાવવામાં લાગતો ખાસ સમય',
      'કારીગરની ઝીણી મહેનત',
    ],
    keywords: [
      'Handwoven Silk Saree',
      'Silk Saree',
      'Traditional Weaving',
      'Handmade Textile',
      'Artisan Saree',
    ],
    dimensions: '',
  },
  hi: {
    originalLanguage: 'Hindi',
    originalText:
      'यह मिट्टी का मटका मैंने चाक पर हाथ से बनाया है और ऊपर सफेद रंग से पारंपरिक डिज़ाइन बनाई है।',
    englishTitle: 'Handcrafted Clay Pot with Painted Rim',
    englishDescription:
      'Clay pot shaped by hand on a wheel and finished with simple white traditional detailing around the rim. Reflects steady handwork and practical everyday craftsmanship.',
    hindiTitle: 'हाथ से बना मिट्टी का मटका',
    hindiDescription:
      'चाक पर हाथ से आकार दिया गया मिट्टी का मटका, जिसके किनारे पर सफेद रंग से पारंपरिक डिज़ाइन बनाई गई है। यह कारीगर की सधी हुई मेहनत और सादी सुंदरता को दर्शाता है।',
    originalTitle: 'हाथ से बना मिट्टी का मटका',
    category: 'Pottery',
    materials: 'Clay',
    craftType: 'Handmade',
    highlights: [
      'Shaped by hand on a wheel',
      'Natural clay vessel',
      'White painted traditional detail',
      'Crafted with steady handwork',
    ],
    hindiHighlights: [
      'चाक पर हाथ से बनाया गया',
      'प्राकृतिक मिट्टी का बर्तन',
      'सफेद रंग से पारंपरिक डिज़ाइन',
      'सधी हुई हस्तनिर्मित कारीगरी',
    ],
    originalHighlights: [
      'चाक पर हाथ से बनाया गया',
      'मिट्टी का बर्तन',
      'सफेद पारंपरिक डिज़ाइन',
      'हस्तनिर्मित कारीगरी',
    ],
    keywords: [
      'Clay Pot',
      'Handcrafted Matka',
      'Wheel-Thrown Pottery',
      'Traditional Clay Vessel',
      'Handmade Home Decor',
    ],
    dimensions: '',
  },
  mr: {
    originalLanguage: 'Marathi',
    originalText:
      'हा सुती दुपट्टा मी हातमागावर तयार केला आहे. हा खूप हलका आणि रोजच्या वापरासाठी आरामदायक आहे.',
    englishTitle: 'Handwoven Lightweight Cotton Dupatta',
    englishDescription:
      'Lightweight cotton dupatta woven by hand on a traditional handloom. Designed to feel soft, breathable, and comfortable for everyday wear.',
    hindiTitle: 'हाथ से बुना हल्का सूती दुपट्टा',
    hindiDescription:
      'पारंपरिक हथकरघा पर हाथ से तैयार किया गया हल्का सूती दुपट्टा। यह मुलायम, हवादार और रोज़ाना पहनने के लिए आरामदायक है।',
    originalTitle: 'हातमागावर तयार सुती दुपट्टा',
    category: 'Textiles',
    materials: 'Cotton',
    craftType: 'Handwoven',
    highlights: [
      'Woven on a handloom',
      'Cotton fabric',
      'Lightweight feel',
      'Comfortable for daily wear',
    ],
    hindiHighlights: [
      'हथकरघा पर हाथ से बुना',
      'सूती कपड़ा',
      'हल्का और मुलायम',
      'रोज़ाना उपयोग में आरामदायक',
    ],
    originalHighlights: [
      'हातमागावर विणलेला',
      'सुती कापड',
      'वजनाने हलका',
      'रोजच्या वापरासाठी आरामदायक',
    ],
    keywords: [
      'Cotton Dupatta',
      'Handloom Dupatta',
      'Lightweight Textile',
      'Everyday Cotton Wrap',
      'Handwoven Craft',
    ],
    dimensions: '',
  },
  ta: {
    originalLanguage: 'Tamil',
    originalText:
      'இந்த பருத்தி துப்பட்டாவை நான் கைத்தறியில் நெய்தேன். இது அணிய மிகவும் லேசாகவும் வசதியாகவும் இருக்கும்.',
    englishTitle: 'Handloom Cotton Dupatta',
    englishDescription:
      'Cotton dupatta woven carefully on a handloom. Crafted to be lightweight and comfortable for easy everyday draping.',
    hindiTitle: 'हथकरघा सूती दुपट्टा',
    hindiDescription:
      'हथकरघा पर सावधानी से बुना गया सूती दुपट्टा। यह पहनने में हल्का और रोज़ाना उपयोग के लिए आरामदायक है।',
    originalTitle: 'கைத்தறி பருத்தி துப்பட்டா',
    category: 'Textiles',
    materials: 'Cotton',
    craftType: 'Handwoven',
    highlights: [
      'Handloom woven',
      'Cotton material',
      'Lightweight drape',
      'Comfortable to wear',
    ],
    hindiHighlights: [
      'हथकरघा पर बुना गया',
      'सूती कपड़ा',
      'पहनने में हल्का',
      'रोज़ाना के लिए आरामदायक',
    ],
    originalHighlights: [
      'கைத்தறியில் நெய்யப்பட்டது',
      'பருத்தி துணி',
      'மிகவும் லேசானது',
      'அணிய வசதியானது',
    ],
    keywords: [
      'Handloom Cotton Dupatta',
      'Cotton Stole',
      'Lightweight Dupatta',
      'Woven by Hand',
      'Everyday Textile',
    ],
    dimensions: '',
  },
};

export const CATALOGER_VOICE_TRANSCRIPTS = {
  gu: MULTILINGUAL_ARTISAN_EXAMPLES.gu.originalText,
  hi: MULTILINGUAL_ARTISAN_EXAMPLES.hi.originalText,
  mr: MULTILINGUAL_ARTISAN_EXAMPLES.mr.originalText,
  ta: MULTILINGUAL_ARTISAN_EXAMPLES.ta.originalText,
  bn: 'এই সুতির দোপাট্টাটি আমি হাতে তাঁতে বুনেছি। এটি খুব হালকা এবং প্রতিদিনের ব্যবহারের জন্য আরামদায়ক।',
  te: 'ఈ కాటన్ దుపట్టాను నేను చేతితో మగ్గంపై నేసాను. ఇది చాలా తేలికగా మరియు సౌకర్యవంతంగా ఉంటుంది.',
  kn: 'ಈ ಹತ್ತಿ ದುಪಟ್ಟಾವನ್ನು ನಾನು ಕೈಮಗ್ಗದಲ್ಲಿ ನೇಯ್ದಿದ್ದೇನೆ. ಇದು ತುಂಬಾ ಹಗುರ ಮತ್ತು ಬಳಸಲು ಆರಾಮದಾಯಕವಾಗಿದೆ.',
  ml: 'ഈ കോട്ടൺ ദുപ്പട്ട ഞാൻ കൈത്തറിയിൽ നെയ്തതാണ്. ഇത് വളരെ ഭാരം കുറഞ്ഞതും ഉപയോഗിക്കാൻ സുഖകരവുമാണ്.',
  pa: 'ਇਹ ਸੂਤੀ ਦੁਪੱਟਾ ਮੈਂ ਹੱਥਖੱਡੀ ਉੱਤੇ ਬੁਣਿਆ ਹੈ। ਇਹ ਬਹੁਤ ਹਲਕਾ ਅਤੇ ਰੋਜ਼ਾਨਾ ਵਰਤੋਂ ਲਈ ਆਰਾਮਦਾਇਕ ਹੈ।',
  en: 'I handwove this silk saree using traditional weaving techniques. It takes significant time and careful craftsmanship to complete each piece.',
};

export const CATALOGER_PROCESSING_STAGES = [
  'Understanding your language...',
  'Identifying product details...',
  'Translating product information...',
  'Creating professional catalog...',
  'Optimizing for buyers...',
];

export function getMultilingualExampleByLang(langId) {
  if (MULTILINGUAL_ARTISAN_EXAMPLES[langId]) {
    return MULTILINGUAL_ARTISAN_EXAMPLES[langId];
  }
  const langMeta =
    CATALOGER_LANGUAGES.find((item) => item.id === langId) || CATALOGER_LANGUAGES[0];
  return {
    ...MULTILINGUAL_ARTISAN_EXAMPLES.gu,
    originalLanguage: langMeta.label,
    originalText: CATALOGER_VOICE_TRANSCRIPTS[langId] || MULTILINGUAL_ARTISAN_EXAMPLES.gu.originalText,
    originalTitle:
      langId === 'en'
        ? MULTILINGUAL_ARTISAN_EXAMPLES.gu.englishTitle
        : MULTILINGUAL_ARTISAN_EXAMPLES.mr.englishTitle,
  };
}

export const CATALOGER_GENERATED_BY_LANG = {
  en: {
    title: 'Handwoven Traditional Cotton Dupatta',
    description:
      'A lightweight, breathable dupatta woven by hand using 100% cotton yarn on a traditional handloom. Soft earthy stripes and neatly twisted border tassels give it timeless everyday warmth. Easy to drape for daily wear, office styling, or festive family gatherings — each piece carries the subtle character of handmade weaving.',
    highlights: [
      'Handmade craftsmanship',
      'Natural cotton fabric',
      'Traditional weaving technique',
      'Lightweight and comfortable',
    ],
    materials: '100% Cotton',
    technique: 'Traditional Handloom Weaving',
  },
  hi: {
    title: 'हाथ से बुना पारंपरिक सूती दुपट्टा',
    description:
      'पारंपरिक हथकरघा पर 100% सूती धागों से हाथ द्वारा बुना गया हल्का और आरामदायक दुपट्टा। इसके सौम्य रंग, महीन बुनाई और हाथ से बने किनारे इसे रोज़ाना पहनने व खास अवसरों दोनों के लिए आकर्षक बनाते हैं। हर पीस में हस्तनिर्मित कारीगरी की अपनी विशेष झलक दिखाई देती है।',
    highlights: [
      'हस्तनिर्मित कारीगरी',
      'प्राकृतिक सूती कपड़ा',
      'पारंपरिक बुनाई तकनीक',
      'हल्का और आरामदायक',
    ],
    materials: '100% सूती (कॉटन)',
    technique: 'पारंपरिक हथकरघा बुनाई',
  },
  gu: {
    title: 'હાથથી વણેલો પરંપરાગત કોટન દુપટ્ટો',
    description:
      'પરંપરાગત હાથસાળ પર 100% સુતરાઉ દોરાથી હાથથી વણેલો હલકો અને આરામદાયક દુપટ્ટો. તેની નમ્ર પટ્ટીઓ અને હાથથી ગૂંથેલા કિનારાના ટસલ્સ તેને રોજિંદા પહેરવા તથા તહેવારો માટે ઉત્તમ બનાવે છે. દરેક દુપટ્ટામાં હસ્તકલાની સાચી સુંદરતા અને નરમાશ અનુભવાય છે.',
    highlights: [
      'હસ્તનિર્મિત કારીગરી',
      'કુદરતી સુતરાઉ કાપડ',
      'પરંપરાગત વણાટ પદ્ધતિ',
      'હલકો અને આરામદાયક',
    ],
    materials: '100% સુતરાઉ (કોટન)',
    technique: 'પરંપરાગત હાથસાળ વણાટ',
  },
  mr: {
    title: 'हाताने विणलेला पारंपरिक सुती दुपट्टा',
    description:
      'पारंपरिक हातमागावर 100% सुती धाग्यांनी तयार केलेला हलका आणि आरामदायक दुपट्टा. साध्या, सौम्य किनारी आणि हाताने केलेल्या गोंड्यांमुळे हा दुपट्टा दैनंदिन वापरासोबत सण-समारंभांसाठीही सुंदर दिसतो.',
    highlights: [
      'हस्तनिर्मित कारागिरी',
      'नैसर्गिक सुती कापड',
      'पारंपरिक विणकाम पद्धत',
      'हलका आणि आरामदायक',
    ],
    materials: '100% कापूस',
    technique: 'पारंपरिक हातमाग विणकाम',
  },
  bn: {
    title: 'হাতে বোনা ঐতিহ্যবাহী সুতির দোপাট্টা',
    description:
      'ঐতিহ্যবাহী তাঁতে ১০০% সুতি সুতো দিয়ে হাতে বোনা হালকা ও আরামদায়ক দোপাট্টা। নরম রঙের পাড় ও হাতে তৈরি ঝালর এটিকে প্রতিদিনের ব্যবহার ও উৎসবের জন্য মানানসই করে তোলে।',
    highlights: [
      'হাতে তৈরি কারুশিল্প',
      'প্রাকৃতিক সুতি কাপড়',
      'ঐতিহ্যবাহী বুনন কৌশল',
      'হালকা ও আরামদায়ক',
    ],
    materials: '১০০% সুতি',
    technique: 'ঐতিহ্যবাহী তাঁত বুনন',
  },
  ta: {
    title: 'கைத்தறி பாரம்பரிய பருத்தி துப்பட்டா',
    description:
      'பாரம்பரிய தறியில் 100% பருத்தி நூலால் கையால் நெய்யப்பட்ட லேசான மற்றும் வசதியான துப்பட்டா. மென்மையான கோடுகள் மற்றும் கைவேலை முனைகள் இதனை தினசரி பயன்பாடு மற்றும் விழாக்களுக்கு ஏற்றதாக்குகின்றன.',
    highlights: [
      'கைவினைத் திறன்',
      'இயற்கை பருத்தி துணி',
      'பாரம்பரிய நெசவு முறை',
      'லேசானது மற்றும் வசதியானது',
    ],
    materials: '100% பருத்தி',
    technique: 'பாரம்பரிய கைத்தறி நெசவு',
  },
  te: {
    title: 'చేతితో నేసిన సంప్రదాయ కాటన్ దుపట్టా',
    description:
      'సంప్రదాయ మగ్గంపై 100% పత్తి దారాలతో చేతితో నేసిన తేలికైన మరియు సౌకర్యవంతమైన దుపట్టా. మృదువైన అంచులు మరియు చేతితో చేసిన టసెల్స్ దీనిని రోజువారీ వినియోగం మరియు పండుగలకు అనువుగా చేస్తాయి.',
    highlights: [
      'చేతిపని నైపుణ్యం',
      'సహజ పత్తి వస్త్రం',
      'సంప్రదాయ నేత విధానం',
      'తేలికైనది మరియు సౌకర్యవంతమైనది',
    ],
    materials: '100% పత్తి',
    technique: 'సంప్రదాయ చేనేత',
  },
};

export const CATALOGER_KEYWORD_SETS = [
  [
    'Handwoven Dupatta',
    'Cotton Dupatta',
    'Traditional Textile',
    'Indian Handicraft',
    'Handmade Fashion',
  ],
  [
    'Handloom Dupatta',
    'Breathable Cotton Stole',
    'Artisan Woven Fabric',
    'Everyday Ethnic Wear',
    'Made by Hand',
  ],
  [
    'Soft Cotton Wrap',
    'Festive Handloom Wear',
    'Natural Fiber Textile',
    'Minimal Indian Craft',
    'Crafted Dupatta',
  ],
];

export const CATALOGER_HISTORY = [
  {
    id: 'hist-1',
    title: 'Traditional Clay Pot',
    languages: 'HI · EN',
    updated: '2 hours ago',
    score: 90,
  },
  {
    id: 'hist-2',
    title: 'Embroidered Wall Art',
    languages: 'GU · HI · EN',
    updated: 'Yesterday',
    score: 94,
  },
  {
    id: 'hist-3',
    title: 'Handmade Bamboo Basket',
    languages: 'EN · HI',
    updated: '3 days ago',
    score: 86,
  },
];

/* -------------------------------------------------------------------------- */
/* AI Pricing Assistant Data (frontend simulation & demo estimates)           */
/* -------------------------------------------------------------------------- */

export const PRICING_PRODUCTS = [
  {
    id: 'handwoven-dupatta',
    name: 'Handwoven Cotton Dupatta',
    category: 'Textiles',
    material: '100% Cotton',
    craftType: 'Traditional Handloom Weaving',
    image: productDupattaImg,
    defaultCosts: {
      material: 380,
      labour: 360,
      packaging: 60,
      other: 50,
    },
    defaultQty: 10,
    defaultHours: 6,
    defaultQuality: 'premium',
    defaultComplexity: 'detailed',
  },
  {
    id: 'traditional-clay-pot',
    name: 'Traditional Clay Pot',
    category: 'Pottery',
    material: 'Terracotta Clay',
    craftType: 'Wheel-Thrown & Hand-Painted',
    image: productClayPotImg,
    defaultCosts: {
      material: 180,
      labour: 260,
      packaging: 90,
      other: 40,
    },
    defaultQty: 12,
    defaultHours: 4,
    defaultQuality: 'standard',
    defaultComplexity: 'simple',
  },
  {
    id: 'embroidered-wall-art',
    name: 'Embroidered Wall Art',
    category: 'Home Decor',
    material: 'Cotton, Thread & Mirrors',
    craftType: 'Hand Embroidery',
    image: productWallArtImg,
    defaultCosts: {
      material: 540,
      labour: 720,
      packaging: 110,
      other: 80,
    },
    defaultQty: 5,
    defaultHours: 12,
    defaultQuality: 'luxury',
    defaultComplexity: 'highly-detailed',
  },
  {
    id: 'bamboo-basket',
    name: 'Handmade Bamboo Basket',
    category: 'Bamboo Craft',
    material: 'Natural Cane & Bamboo',
    craftType: 'Hand-Woven Basketry',
    image: productBasketImg,
    defaultCosts: {
      material: 240,
      labour: 340,
      packaging: 75,
      other: 45,
    },
    defaultQty: 8,
    defaultHours: 5,
    defaultQuality: 'premium',
    defaultComplexity: 'detailed',
  },
];

export const QUALITY_OPTIONS = [
  { id: 'standard', label: 'Standard', multiplier: 1.0, note: 'Everyday craft' },
  { id: 'premium', label: 'Premium', multiplier: 1.14, note: 'Refined finish' },
  { id: 'luxury', label: 'Luxury', multiplier: 1.28, note: 'Heirloom grade' },
];

export const COMPLEXITY_OPTIONS = [
  { id: 'simple', label: 'Simple', multiplier: 1.0, note: 'Minimal steps' },
  { id: 'detailed', label: 'Detailed', multiplier: 1.12, note: 'Intricate pattern' },
  { id: 'highly-detailed', label: 'Highly Detailed', multiplier: 1.25, note: 'Masterwork effort' },
];

export const PRICING_PROCESSING_STAGES = [
  'Analyzing product',
  'Calculating costs',
  'Evaluating craftsmanship',
  'Checking market signals',
  'Preparing recommendation',
];

export const PRICING_FACTORS = [
  {
    id: 'material',
    title: 'Material Cost',
    impact: 'High impact',
    tone: 'terracotta',
    description: 'Raw yarn, clay, dyes, or natural cane form the base of your price.',
    icon: 'Layers',
  },
  {
    id: 'craftsmanship',
    title: 'Craftsmanship',
    impact: 'High impact',
    tone: 'terracotta',
    description: 'Handwork skill, finishing quality, and pattern detail add lasting value.',
    icon: 'Sparkles',
  },
  {
    id: 'time',
    title: 'Production Time',
    impact: 'Medium impact',
    tone: 'zari',
    description: 'Hours spent making each piece ensure fair compensation for your effort.',
    icon: 'Clock',
  },
  {
    id: 'positioning',
    title: 'Product Positioning',
    impact: 'Medium impact',
    tone: 'forest',
    description: 'Standard, premium, or luxury styling guides how buyers perceive worth.',
    icon: 'Award',
  },
  {
    id: 'market',
    title: 'Market Range',
    impact: 'Medium impact',
    tone: 'forest',
    description: 'Comparable demo price bands keep your listing competitive and fair.',
    icon: 'Compass',
  },
];

export const PRICING_HISTORY = [
  {
    id: 'ph-1',
    product: 'Handwoven Cotton Dupatta',
    cost: 850,
    price: 1499,
    marginPct: 43,
    date: 'Today',
  },
  {
    id: 'ph-2',
    product: 'Traditional Clay Pot',
    cost: 570,
    price: 920,
    marginPct: 38,
    date: '2 days ago',
  },
  {
    id: 'ph-3',
    product: 'Embroidered Wall Art',
    cost: 1450,
    price: 2650,
    marginPct: 45,
    date: 'Last week',
  },
];

/* -------------------------------------------------------------------------- */
/* Marketplace Data (derived honestly from centralized catalog modules)       */
/* -------------------------------------------------------------------------- */

export const MARKETPLACE_STATS = [
  { id: 'ms-active', label: 'Catalog Products', value: PRODUCTS.length, suffix: '', icon: 'Package', tone: 'terracotta', i18nKey: 'catalog.stats.products' },
  { id: 'ms-artisans', label: 'Active Artisans', value: ARTISANS.length, suffix: '', icon: 'Users', tone: 'forest', i18nKey: 'catalog.stats.artisans' },
  { id: 'ms-categories', label: 'Craft Categories', value: CATEGORIES.length, suffix: '', icon: 'LayoutGrid', tone: 'zari', i18nKey: 'catalog.stats.categories' },
  { id: 'ms-subcategories', label: 'Subcategories', value: TOTAL_SUBCATEGORIES_COUNT, suffix: '', icon: 'Compass', tone: 'neutral', i18nKey: 'catalog.stats.subcategories' },
];

export const MARKETPLACE_CATEGORIES = [
  'All',
  ...CATEGORIES.map((c) => c.name),
];

export const MARKETPLACE_CRAFT_TYPES = [
  'All Crafts',
  ...Array.from(new Set(PRODUCTS.map((p) => p.craftType))).sort(),
];

export const MARKETPLACE_MATERIALS = [
  'All Materials',
  'Cotton',
  'Silk',
  'Wool',
  'Terracotta',
  'Ceramic',
  'Wood',
  'Brass',
  'Copper',
  'Bell Metal',
  'Bamboo',
  'Cane',
  'Jute',
  'Leather',
  'Paper',
];

export const MARKETPLACE_MOQ_FILTERS = [
  { id: 'all', label: 'Any MOQ', max: Infinity },
  { id: '1', label: 'MOQ 1 (Single Unit)', max: 1 },
  { id: '1-5', label: '1 – 5 units', max: 5 },
  { id: '6-10', label: 'Up to 10 units', max: 10 },
  { id: '11-25', label: 'Up to 25 units', max: 25 },
  { id: '26-50', label: 'Up to 50 units', max: 50 },
];

export const MARKETPLACE_STATUSES = [
  'All Statuses',
  'Published',
  'Marketplace Ready',
  'High Interest',
  'New',
  'Out of Stock',
];

export const MARKETPLACE_PRICE_RANGES = [
  { id: 'all', label: 'All Prices', min: 0, max: Infinity },
  { id: 'under-1000', label: 'Under ₹1,000', min: 0, max: 999 },
  { id: '1000-2000', label: '₹1,000 – ₹2,000', min: 1000, max: 2000 },
  { id: '2000-3500', label: '₹2,001 – ₹3,500', min: 2001, max: 3500 },
  { id: 'above-3500', label: 'Above ₹3,500', min: 3501, max: Infinity },
];

export const MARKETPLACE_SORT_OPTIONS = [
  { id: 'recommended', label: 'Recommended', i18nKey: 'marketplace.recommended' },
  { id: 'trending', label: 'Trending', i18nKey: 'marketplace.trending' },
  { id: 'newest', label: 'Newest', i18nKey: 'marketplace.newest' },
  { id: 'price-low', label: 'Price: Low to High', i18nKey: 'marketplace.priceLow' },
  { id: 'price-high', label: 'Price: High to Low', i18nKey: 'marketplace.priceHigh' },
  { id: 'highest-rated', label: 'Highest Rated', i18nKey: 'catalog.sort.highestRated' },
  { id: 'most-viewed', label: 'Most Popular', i18nKey: 'catalog.sort.mostPopular' },
];

export const HOME_MARKETPLACE_CATEGORIES = [
  { id: 'All', label: 'All Crafts' },
  ...CATEGORIES.slice(0, 10).map((c) => ({ id: c.shortName, label: c.shortName })),
];

export const HOME_MARKETPLACE_LOCATIONS = [
  'All India',
  ...Array.from(new Set(PRODUCTS.map((p) => p.state).filter(Boolean))).sort(),
];

export const CRAFT_CATEGORY_OPTIONS = CATEGORIES.map((c) => c.name);

export const MARKETPLACE_PRODUCTS = PRODUCTS;

export const MARKETPLACE_OPPORTUNITIES = [
  {
    id: 'opp-textiles',
    category: 'Textiles',
    title: 'Traditional Textiles',
    description: 'Growing interest from B2B buyers',
    interestLevel: 'High Interest',
    buyersCount: '38 potential buyers',
    tone: 'terracotta',
    icon: 'Layers',
  },
  {
    id: 'opp-decor',
    category: 'Home Decor',
    title: 'Handmade Home Decor',
    description: 'High demand this season',
    interestLevel: 'Peak Season',
    buyersCount: '52 potential buyers',
    tone: 'zari',
    icon: 'Flame',
  },
  {
    id: 'opp-eco',
    category: 'Bamboo',
    title: 'Eco-friendly Crafts',
    description: 'New buyer opportunities',
    interestLevel: 'Growing Fast',
    buyersCount: '29 potential buyers',
    tone: 'forest',
    icon: 'Leaf',
  },
];

export const B2B_BUYER_OPPORTUNITIES = [
  {
    id: 'buyer-boutiques',
    category: 'Boutique Retailers',
    interestedIn: 'Handloom stoles, dupattas & textile accents',
    location: 'Mumbai · Bengaluru · Jaipur',
    status: 'Active Request',
    tone: 'terracotta',
    icon: 'ShoppingBag',
  },
  {
    id: 'buyer-decor',
    category: 'Home Decor Stores',
    interestedIn: 'Terracotta vases, wall art & ceramic sets',
    location: 'New Delhi · Pune',
    status: 'High Demand',
    tone: 'zari',
    icon: 'Lamp',
  },
  {
    id: 'buyer-gifts',
    category: 'Gift Shops',
    interestedIn: 'Curated brass accents & wooden craft boxes',
    location: 'Ahmedabad · Hyderabad',
    status: 'Bulk Inquiry',
    tone: 'forest',
    icon: 'Gift',
  },
  {
    id: 'buyer-hospitality',
    category: 'Hospitality Businesses',
    interestedIn: 'Bamboo baskets, table runners & earthy pottery',
    location: 'Goa · Udaipur · Kochi',
    status: 'Open Sourcing',
    tone: 'neutral',
    icon: 'Building2',
  },
];

export const FEATURED_ARTISANS = [
  'meera-devi',
  'rameshwar-prajapati',
  'bimala-das',
  'sukdev-karmakar',
  'kiranben-rabari',
  'imran-ansari',
  'kavita-jha',
  'arjun-meghwal',
].map((slug) => {
  const artisan = ARTISAN_MAP[slug] || ARTISANS[0];
  const productsCount = PRODUCTS.filter((p) => p.artisanSlug === artisan.slug).length;
  return {
    id: `fa-${artisan.slug}`,
    name: artisan.name,
    initials: artisan.initials,
    slug: artisan.slug,
    craft: artisan.craft,
    location: artisan.location,
    verified: Boolean(artisan.verified),
    productsCount,
    accent: artisan.accent,
    cover: artisan.cover,
  };
});

/* -------------------------------------------------------------------------- */
/* Product Details Data (frontend demo content keyed by product id)           */
/* -------------------------------------------------------------------------- */

export const AVAILABILITY_CHANNELS = [
  { id: 'b2b', label: 'B2B Buyers', note: 'Wholesale & boutique orders', icon: 'Building2' },
  { id: 'government', label: 'Government Marketplace', note: 'Emporiums & institutional', icon: 'Landmark' },
  { id: 'online', label: 'Online Marketplace', note: 'Direct online storefronts', icon: 'Globe' },
  { id: 'direct', label: 'Direct Orders', note: 'Artisan-to-buyer orders', icon: 'MessageCircleHeart' },
];

export const RELATED_OPPORTUNITIES = [
  {
    id: 'ro-textiles',
    title: 'Traditional Textiles',
    description: 'Steady interest from curated boutiques and festive shoppers.',
    interest: 'High Interest',
    category: 'Textiles',
  },
  {
    id: 'ro-decor',
    title: 'Home Decor',
    description: 'Warm, earthy handmade accents remain popular for interiors.',
    interest: 'Seasonal Peak',
    category: 'Home Decor',
  },
  {
    id: 'ro-gifts',
    title: 'Handmade Gifts',
    description: 'Growing demand for thoughtful, artisan-made gift pieces.',
    interest: 'Growing',
    category: 'Woodcraft',
  },
];

const EXTRA_DETAIL_PROFILES = {
  'handwoven-cotton-dupatta': {
    categoryLabel: 'Traditional Textiles',
    shortDescription:
      'A handcrafted textile created using traditional handloom techniques.',
    suggestedMin: 1299,
    suggestedMax: 1699,
    material: 'Cotton',
    craftTechnique: 'Handloom Weaving',
    dimensions: '2.25m × 1.0m',
    weight: '250g',
    location: 'Chanderi, Madhya Pradesh',
    availability: 'In Stock · Made to Order',
    highlights: [
      '100% Cotton',
      'Handwoven',
      'Traditional Craft',
      'Lightweight',
      'Handmade',
      'Artisan Produced',
    ],
    story:
      'The piece is created using traditional handloom techniques and reflects the artisan’s attention to detail and knowledge of the craft. Soft cotton yarn is carefully measured, warped, and woven line by line before each end is finished with neat hand-twisted tassels.',
    marketInterest: { level: 'High', views: 1284, saved: 96, buyers: 24 },
    availableFor: ['b2b', 'government', 'online', 'direct'],
    experienceYears: '14 years (demo)',
  },
  'terracotta-decorative-pot': {
    categoryLabel: 'Traditional Pottery',
    shortDescription:
      'Wheel-thrown terracotta vessel finished with delicate hand-painted geometric detailing.',
    suggestedMin: 750,
    suggestedMax: 1050,
    material: 'Natural Terracotta Clay',
    craftTechnique: 'Wheel-Thrown & Hand-Painted',
    dimensions: '24cm × 20cm × 20cm',
    weight: '1.1kg',
    location: 'Jaipur, Rajasthan',
    availability: 'In Stock · Ready to Ship',
    highlights: [
      'Natural Clay',
      'Wheel-Thrown',
      'Hand-Painted Rim',
      'Earthy Finish',
      'Handmade',
      'Artisan Produced',
    ],
    story:
      'Shaped gently on a traditional potter’s wheel, this clay vessel is sun-dried and kiln-fired to bring out its warm terracotta tone. Fine hand-painted strokes around the rim add a quiet decorative touch suited for living spaces and entryways.',
    marketInterest: { level: 'High', views: 940, saved: 74, buyers: 19 },
    availableFor: ['b2b', 'online', 'direct'],
    experienceYears: '18 years (demo)',
  },
  'bamboo-storage-basket': {
    categoryLabel: 'Eco Bamboo Craft',
    shortDescription:
      'Finely woven cane and bamboo storage basket crafted for calm, clutter-free living.',
    suggestedMin: 999,
    suggestedMax: 1399,
    material: 'Natural Bamboo & Cane',
    craftTechnique: 'Hand-Woven Basketry',
    dimensions: '28cm × 28cm × 26cm',
    weight: '420g',
    location: 'Barpeta, Assam',
    availability: 'In Stock · Bulk Available',
    highlights: [
      'Natural Bamboo',
      'Lightweight',
      'Durable Weave',
      'Eco-Friendly',
      'Handmade',
      'Artisan Produced',
    ],
    story:
      'Carefully split bamboo strips are smoothed by hand and interlaced in a tight diagonal weave. The braided rim adds strength while keeping the basket light enough to move easily from room to room.',
    marketInterest: { level: 'Growing', views: 685, saved: 58, buyers: 15 },
    availableFor: ['b2b', 'government', 'online', 'direct'],
    experienceYears: '11 years (demo)',
  },
  'hand-painted-wall-art': {
    categoryLabel: 'Artisan Wall Art',
    shortDescription:
      'Circular hand-embroidered textile hoop featuring geometric thread and mirror-work accents.',
    suggestedMin: 1850,
    suggestedMax: 2450,
    material: 'Cotton Fabric, Thread & Mirrors',
    craftTechnique: 'Hand Embroidery',
    dimensions: '30cm × 30cm × 1.5cm',
    weight: '310g',
    location: 'Bhuj, Gujarat',
    availability: 'Made to Order · 5–7 Days',
    highlights: [
      'Hand-Embroidered',
      'Mirror Work',
      'Ready to Hang',
      'Unique Pattern',
      'Handmade',
      'Artisan Produced',
    ],
    story:
      'Every geometric ring on this wall hoop is stitched carefully by hand using earthy rust, indigo, ochre, and ivory threads. Small reflective accents catch soft daylight, turning bare walls into warm focal points.',
    marketInterest: { level: 'High', views: 1120, saved: 88, buyers: 21 },
    availableFor: ['online', 'direct', 'b2b'],
    experienceYears: '16 years (demo)',
  },
};

const PRODUCT_ID_ALIASES = {
  'traditional-clay-pot': 'terracotta-decorative-pot',
  'embroidered-wall-art': 'hand-painted-wall-art',
  'handmade-bamboo-basket': 'bamboo-storage-basket',
  'chanderi-zari-stole': 'banarasi-silk-zari-stole',
  'hammered-brass-urli': 'heritage-brass-urli',
};

export function getProductDetailById(id) {
  const resolvedId = PRODUCT_ID_ALIASES[id] || id;
  const base = getProductById(resolvedId);
  if (!base) return null;
  const extra = EXTRA_DETAIL_PROFILES[base.slug] || EXTRA_DETAIL_PROFILES[base.id];
  const directoryArtisan = getArtisanProfileById(base.artisanSlug);
  const featuredArtisan = FEATURED_ARTISANS.find((a) => a.slug === base.artisanSlug);
  const artisan = featuredArtisan || (directoryArtisan ? {
    id: directoryArtisan.id,
    name: directoryArtisan.name,
    initials: directoryArtisan.initials,
    slug: directoryArtisan.id,
    craft: directoryArtisan.craft,
    location: directoryArtisan.location,
    productsCount: directoryArtisan.stats?.[0]?.value || 12,
    accent: directoryArtisan.accent,
    cover: directoryArtisan.heroImage,
  } : FEATURED_ARTISANS[0]);

  const ownImages = Array.isArray(base.images) ? base.images.filter(Boolean) : [];

  if (extra) {
    return {
      ...base,
      ...extra,
      image: base.image,
      images: ownImages,
      gallery: ownImages, // Strictly own images ONLY — never recycled cross-product photos!
      placeholderMeta: base.placeholderMeta,
      location: base.location || extra.location,
      availability:
        base.stock <= 0
          ? 'Currently Out of Stock'
          : base.stock <= Math.max(5, base.moq || 5)
            ? `Low Stock · ${base.stock} left`
            : `In Stock · ${base.stock} ready`,
      artisanProfile: artisan,
    };
  }

  return {
    ...base,
    categoryLabel: base.subcategory ? `${base.category} · ${base.subcategory}` : base.category,
    shortDescription:
      base.description ||
      'A thoughtfully handmade craft piece reflecting traditional techniques and everyday durability.',
    suggestedMin: Math.max(250, Math.round((base.price * 0.86) / 50) * 50 - 1),
    suggestedMax: Math.round((base.price * 1.14) / 50) * 50 - 1,
    material: base.materials || 'Natural Artisan Material',
    craftTechnique: base.craftType,
    dimensions: base.dimensions || 'Standard Artisan Size',
    weight: base.weight || '480g',
    location: base.location || artisan.location,
    availability:
      base.availableQuantity <= 0
        ? 'Currently Out of Stock'
        : base.availableQuantity <= Math.max(5, base.moq || 5)
          ? `Low Stock · ${base.availableQuantity} left`
          : `In Stock · ${base.availableQuantity} ready`,
    highlights: Array.isArray(base.tags) && base.tags.length > 0
      ? [...base.tags, 'Handmade', 'Artisan Produced'].slice(0, 6)
      : [base.craftType, 'Small Batch', 'Traditional Craft', 'Handmade'],
    story:
      base.craftStory ||
      'The piece is created using traditional handcraft techniques and reflects the artisan’s attention to detail and practical knowledge of the craft.',
    gallery: ownImages, // Strictly own images ONLY — placeholder renders cleanly when empty!
    marketInterest: {
      level: base.trending ? 'High' : 'Growing',
      views: base.views + 320,
      saved: Math.max(12, Math.round(base.reviewCount * 1.4)),
      buyers: Math.max(6, Math.round(base.reviewCount * 0.45)),
    },
    availableFor: ['b2b', 'online', 'direct'],
    experienceYears: `${directoryArtisan?.yearsOfExperience || 12} years (demo)`,
    artisanProfile: artisan,
  };
}

/* -------------------------------------------------------------------------- */
/* Artisan Profile Data (frontend demo content — zero fake certifications)    */
/* -------------------------------------------------------------------------- */

export const CRAFT_SPECIALTIES = [
  {
    id: 'sp-handloom',
    title: 'Handloom Textiles',
    description: 'Breathable cotton and soft blended fabrics woven with care on traditional looms.',
    icon: 'Layers',
    tone: 'terracotta',
  },
  {
    id: 'sp-dyeing',
    title: 'Natural Dyeing',
    description: 'Calm earthy palettes prepared thoughtfully in small studio batches.',
    icon: 'Droplets',
    tone: 'zari',
  },
  {
    id: 'sp-weaving',
    title: 'Traditional Weaving',
    description: 'Balanced borders, neat selvedges, and hand-twisted edge tassels.',
    icon: 'Grid2x2',
    tone: 'forest',
  },
  {
    id: 'sp-embroidery',
    title: 'Handmade Embroidery',
    description: 'Subtle stitched accents adding quiet texture to everyday and festive pieces.',
    icon: 'Sparkles',
    tone: 'neutral',
  },
];

export const CRAFT_PROCESS_STEPS = [
  { step: '01', title: 'Material Selection', note: 'Sorting yarn & natural fibres', icon: 'PackageCheck' },
  { step: '02', title: 'Preparation', note: 'Sizing, dyeing & warping', icon: 'Droplets' },
  { step: '03', title: 'Handcrafting', note: 'Patient weaving by hand', icon: 'Hand' },
  { step: '04', title: 'Finishing', note: 'Tassels, inspection & fold', icon: 'Scissors' },
  { step: '05', title: 'Marketplace Ready', note: 'Enhanced photo & catalog', icon: 'Store' },
];

export const CRAFT_GALLERY = [
  {
    id: 'cg-1',
    title: 'Artisan at work',
    caption: 'Shaping each piece with steady hands',
    image: artisanHandsImg,
    span: 'sm:col-span-2 sm:row-span-2',
  },
  {
    id: 'cg-2',
    title: 'Material preparation',
    caption: 'Soft cotton threads & earthy borders',
    image: productDupattaImg,
    span: '',
  },
  {
    id: 'cg-3',
    title: 'Handcraft detailing',
    caption: 'Fine woven texture and mirror stitches',
    image: productWallArtImg,
    span: '',
  },
  {
    id: 'cg-4',
    title: 'Finished craft',
    caption: 'Studio-lit pieces ready for buyers',
    image: heroCraftImg,
    span: 'sm:col-span-2',
  },
];

export const BUYER_TRUST_POINTS = [
  {
    id: 'bt-1',
    title: 'Handmade Products',
    description: 'Thoughtfully crafted pieces produced in small artisan batches.',
    icon: 'Hand',
  },
  {
    id: 'bt-2',
    title: 'Professional Catalog',
    description: 'Clear photographs, dimensions, and multilingual descriptions.',
    icon: 'FileCheck2',
  },
  {
    id: 'bt-3',
    title: 'Transparent Pricing',
    description: 'Fair pricing informed by material cost and making effort.',
    icon: 'IndianRupee',
  },
  {
    id: 'bt-4',
    title: 'Consistent Product Quality',
    description: 'Careful finishing checks before every order is prepared.',
    icon: 'ShieldCheck',
  },
];

const ARTISAN_DIRECTORY = {
  'meera-devi': {
    id: 'meera-devi',
    name: 'Meera Ben Patel',
    shortName: 'Meera',
    initials: 'MP',
    craft: 'Traditional Handloom Artisan',
    location: 'Ahmedabad, Gujarat',
    accent: 'bg-[#1F3B34] text-[#FAF7F2]',
    intro:
      'Crafting traditional handmade products with care, skill and generations of knowledge.',
    about:
      'This sample profile represents an independent artisan bringing handwoven textiles and earthy home pieces to digital buyers. Every piece is finished carefully in small quantities, paired with clear catalog details so buyers know exactly what they are ordering.',
    story:
      'Each day begins by checking yarn tension, sorting natural-toned threads, and preparing small loom batches. Rather than rushing volume, the focus stays on balanced weaves, soft hand-feel, and tidy border finishing. Digital cataloging tools help turn finished workshop pieces into clear, multilingual listings ready for boutiques and direct orders alike.',
    heroImage: productDupattaImg,
    stats: [
      { id: 'as-prod', label: 'Products', value: 24, suffix: '' },
      { id: 'as-years', label: 'Years of Crafting', value: 12, suffix: '+' },
      { id: 'as-markets', label: 'Markets Reached', value: 8, suffix: '' },
      { id: 'as-interest', label: 'Buyer Interest', value: 1.8, suffix: 'K', decimals: 1 },
    ],
    sellingChannels: ['b2b', 'government', 'online', 'direct'],
  },
  'rameshwar-prajapati': {
    id: 'rameshwar-prajapati',
    name: 'Rameshwar Prajapati',
    shortName: 'Rameshwar',
    initials: 'RP',
    craft: 'Blue Pottery & Terracotta Artisan',
    location: 'Jaipur, Rajasthan',
    accent: 'bg-[#B8502C] text-white',
    intro:
      'Shaping terracotta vessels and painted ceramic forms with patient wheel-work.',
    about:
      'Sample artisan profile showcasing handmade pottery crafted in small kiln runs. Clear product dimensions, studio photos, and fair price bands make ordering straightforward for retail and home-decor buyers.',
    story:
      'Clay is wedged, centered on a traditional wheel, and shaped gently by hand before drying slowly in courtyard shade. Delicate rim patterns are painted one piece at a time so each pot and vase feels calm and distinctive in modern interiors.',
    heroImage: productPotteryImg,
    stats: [
      { id: 'as-prod', label: 'Products', value: 24, suffix: '' },
      { id: 'as-years', label: 'Years of Crafting', value: 18, suffix: '+' },
      { id: 'as-markets', label: 'Markets Reached', value: 11, suffix: '' },
      { id: 'as-interest', label: 'Buyer Interest', value: 2.1, suffix: 'K', decimals: 1 },
    ],
    sellingChannels: ['b2b', 'online', 'direct'],
  },
  'bimala-das': {
    id: 'bimala-das',
    name: 'Bimala Das',
    shortName: 'Bimala',
    initials: 'BD',
    craft: 'Bamboo & Cane Craft Artisan',
    location: 'Barpeta, Assam',
    accent: 'bg-[#A67B3E] text-white',
    intro:
      'Weaving lightweight natural cane and bamboo baskets designed for everyday living.',
    about:
      'Sample profile representing eco-friendly basketry makers sharing sustainable home storage items with wider B2B and direct buyer networks.',
    story:
      'Carefully seasoned bamboo strips are split evenly and interlaced in diagonal patterns that offer strength without heavy weight. Each braided rim is checked by hand for smooth everyday use.',
    heroImage: productBasketImg,
    stats: [
      { id: 'as-prod', label: 'Products', value: 14, suffix: '' },
      { id: 'as-years', label: 'Years of Crafting', value: 11, suffix: '+' },
      { id: 'as-markets', label: 'Markets Reached', value: 6, suffix: '' },
      { id: 'as-interest', label: 'Buyer Interest', value: 1.2, suffix: 'K', decimals: 1 },
    ],
    sellingChannels: ['b2b', 'government', 'online', 'direct'],
  },
  'sukdev-karmakar': {
    id: 'sukdev-karmakar',
    name: 'Sukdev Karmakar',
    shortName: 'Sukdev',
    initials: 'SK',
    craft: 'Dhokra & Hammered Brass Artisan',
    location: 'Bastar, Chhattisgarh',
    accent: 'bg-[#2A241E] text-[#FAF7F2]',
    intro:
      'Creating hammered brass home accents and small sculptural forms with lasting warmth.',
    about:
      'Sample profile representing independent metalcraft artisans preparing professional product listings for gifting, hospitality, and interior stores.',
    story:
      'Every brass accent takes shape through steady hand-hammering and careful surface finishing, allowing natural metallic luster to soften gracefully with time.',
    heroImage: productBrassImg,
    stats: [
      { id: 'as-prod', label: 'Products', value: 11, suffix: '' },
      { id: 'as-years', label: 'Years of Crafting', value: 15, suffix: '+' },
      { id: 'as-markets', label: 'Markets Reached', value: 7, suffix: '' },
      { id: 'as-interest', label: 'Buyer Interest', value: 1.4, suffix: 'K', decimals: 1 },
    ],
    sellingChannels: ['b2b', 'online', 'direct'],
  },
  'kiranben-rabari': {
    id: 'kiranben-rabari',
    name: 'Kiranben Rabari',
    shortName: 'Kiranben',
    initials: 'KR',
    craft: 'Hand-Embroidery & Wall Art Artisan',
    location: 'Bhuj, Gujarat',
    accent: 'bg-[#963E1F] text-white',
    intro:
      'Stitching expressive geometric motifs and mirror-work wall hoops by hand.',
    about:
      'Sample profile representing embroidery artisans translating fine needlework into clean, buyer-ready digital catalogs.',
    story:
      'Each circular hoop is laid out carefully by hand before rust, indigo, ochre, and ivory threads are stitched slowly around small reflective accents.',
    heroImage: productWallArtImg,
    stats: [
      { id: 'as-prod', label: 'Products', value: 16, suffix: '' },
      { id: 'as-years', label: 'Years of Crafting', value: 16, suffix: '+' },
      { id: 'as-markets', label: 'Markets Reached', value: 9, suffix: '' },
      { id: 'as-interest', label: 'Buyer Interest', value: 1.6, suffix: 'K', decimals: 1 },
    ],
    sellingChannels: ['b2b', 'online', 'direct'],
  },
  'devendra-kumawat': {
    id: 'devendra-kumawat',
    name: 'Devendra Kumawat',
    shortName: 'Devendra',
    initials: 'DK',
    craft: 'Jaipur Blue Pottery Artisan',
    location: 'Jaipur, Rajasthan',
    accent: 'bg-[#1F3B34] text-[#FAF7F2]',
    intro:
      'Painting cobalt botanical motifs onto hand-molded quartz ceramic vessels.',
    about:
      'Sample profile representing Jaipur blue pottery painters presenting delicate ceramic ware with crisp photography and transparent dimensions.',
    story:
      'Every floral curve is brushed patiently by hand before low-fire glazing brings out crisp ivory and indigo contrast across the vessel.',
    heroImage: productPotteryImg,
    stats: [
      { id: 'as-prod', label: 'Products', value: 19, suffix: '' },
      { id: 'as-years', label: 'Years of Crafting', value: 14, suffix: '+' },
      { id: 'as-markets', label: 'Markets Reached', value: 10, suffix: '' },
      { id: 'as-interest', label: 'Buyer Interest', value: 2.0, suffix: 'K', decimals: 1 },
    ],
    sellingChannels: ['b2b', 'online', 'direct'],
  },
  'subhadra-mohapatra': {
    id: 'subhadra-mohapatra',
    name: 'Subhadra Mohapatra',
    shortName: 'Subhadra',
    initials: 'SM',
    craft: 'Wood Carving & Motif Artisan',
    location: 'Puri, Odisha',
    accent: 'bg-[#B8502C] text-white',
    intro:
      'Carving coastal motifs and storytelling reliefs into seasoned hardwood boxes.',
    about:
      'Sample profile representing Odisha woodcraft artisans moving keepsake boxes and decor panels from seasonal fairs into digital discovery.',
    story:
      'Patterns are chalked gently onto smooth timber panels before fine hand chisels carve subtle depth finished with warm natural wax.',
    heroImage: productBrassImg,
    stats: [
      { id: 'as-prod', label: 'Products', value: 12, suffix: '' },
      { id: 'as-years', label: 'Years of Crafting', value: 13, suffix: '+' },
      { id: 'as-markets', label: 'Markets Reached', value: 6, suffix: '' },
      { id: 'as-interest', label: 'Buyer Interest', value: 1.1, suffix: 'K', decimals: 1 },
    ],
    sellingChannels: ['b2b', 'online', 'direct'],
  },
  'imran-ansari': {
    id: 'imran-ansari',
    name: 'Imran Ansari',
    shortName: 'Imran',
    initials: 'IA',
    craft: 'Master Loom Weaver',
    location: 'Varanasi, Uttar Pradesh',
    accent: 'bg-[#2A241E] text-[#FAF7F2]',
    intro:
      'Weaving lightweight silk stoles with refined metallic borders on wooden pit looms.',
    about:
      'Sample profile highlighting independent Banarasi weavers presenting honest fabric care notes and pricing clarity online.',
    story:
      'Fine weft threads are thrown rhythmically across tight silk warps, balancing crisp borders with soft, effortless drape.',
    heroImage: productTextileImg,
    stats: [
      { id: 'as-prod', label: 'Products', value: 21, suffix: '' },
      { id: 'as-years', label: 'Years of Crafting', value: 20, suffix: '+' },
      { id: 'as-markets', label: 'Markets Reached', value: 14, suffix: '' },
      { id: 'as-interest', label: 'Buyer Interest', value: 2.3, suffix: 'K', decimals: 1 },
    ],
    sellingChannels: ['b2b', 'government', 'online', 'direct'],
  },
  'sunita-deshmukh': {
    id: 'sunita-deshmukh',
    name: 'Sunita Deshmukh',
    shortName: 'Sunita',
    initials: 'SD',
    craft: 'Hand Embroidery Artisan',
    location: 'Pune, Maharashtra',
    accent: 'bg-[#963E1F] text-white',
    intro:
      'Stitching calm everyday cushion covers and table accents using soft cotton threads.',
    about:
      'Sample profile representing home-based embroidery artisans building neat digital catalogs in their preferred language.',
    story:
      'Balanced geometric rows are hand-stitched in small home batches, focusing on neat backs, sturdy seams, and gentle colour palettes.',
    heroImage: productDupattaImg,
    stats: [
      { id: 'as-prod', label: 'Products', value: 15, suffix: '' },
      { id: 'as-years', label: 'Years of Crafting', value: 9, suffix: '+' },
      { id: 'as-markets', label: 'Markets Reached', value: 5, suffix: '' },
      { id: 'as-interest', label: 'Buyer Interest', value: 0.9, suffix: 'K', decimals: 1 },
    ],
    sellingChannels: ['online', 'direct'],
  },
  'selvi-natarajan': {
    id: 'selvi-natarajan',
    name: 'Selvi Natarajan',
    shortName: 'Selvi',
    initials: 'SN',
    craft: 'Brass Metalcraft Artisan',
    location: 'Thanjavur, Tamil Nadu',
    accent: 'bg-[#A67B3E] text-white',
    intro:
      'Forging quiet, sculptural brass vessels and lamps made to patina gracefully.',
    about:
      'Sample profile representing South Indian metalcraft artisans showcasing heirloom brass accents directly to buyers.',
    story:
      'Each sheet of brass is worked slowly by mallet and anvil, shaped evenly before warm buffing preserves authentic hand-hammered texture.',
    heroImage: heroCraftImg,
    stats: [
      { id: 'as-prod', label: 'Products', value: 14, suffix: '' },
      { id: 'as-years', label: 'Years of Crafting', value: 17, suffix: '+' },
      { id: 'as-markets', label: 'Markets Reached', value: 9, suffix: '' },
      { id: 'as-interest', label: 'Buyer Interest', value: 1.7, suffix: 'K', decimals: 1 },
    ],
    sellingChannels: ['b2b', 'online', 'direct'],
  },
  'harish-gowda': {
    id: 'harish-gowda',
    name: 'Harish Gowda',
    shortName: 'Harish',
    initials: 'HG',
    craft: 'Woodcraft & Turnery Artisan',
    location: 'Mysuru, Karnataka',
    accent: 'bg-[#1F3B34] text-[#FAF7F2]',
    intro:
      'Crafting smooth, lathe-turned wooden keepsake boxes and calm tabletop utility pieces.',
    about:
      'Sample profile showcasing Mysuru woodworking artisans turning seasoned timber into durable modern home essentials.',
    story:
      'Selected wood blocks are turned steadily by hand, sanded silky smooth, and polished with earthy finishes that highlight natural grain.',
    heroImage: productBasketImg,
    stats: [
      { id: 'as-prod', label: 'Products', value: 11, suffix: '' },
      { id: 'as-years', label: 'Years of Crafting', value: 12, suffix: '+' },
      { id: 'as-markets', label: 'Markets Reached', value: 6, suffix: '' },
      { id: 'as-interest', label: 'Buyer Interest', value: 1.0, suffix: 'K', decimals: 1 },
    ],
    sellingChannels: ['b2b', 'online', 'direct'],
  },
};

export function getArtisanProfileById(slug) {
  const artisan = getArtisanBySlug(slug);
  if (!artisan) return null;
  const ownedCount = PRODUCTS.filter((p) => p.artisanSlug === artisan.slug).length;
  const totalViews = PRODUCTS.filter((p) => p.artisanSlug === artisan.slug).reduce(
    (sum, p) => sum + (p.views || 0),
    0
  );
  return {
    ...artisan,
    stats: [
      { id: 'as-prod', label: 'Products', value: ownedCount, suffix: '' },
      { id: 'as-years', label: 'Years of Crafting', value: artisan.yearsOfExperience || 12, suffix: '+' },
      { id: 'as-markets', label: 'Markets Reached', value: Math.max(4, Math.min(14, ownedCount + 3)), suffix: '' },
      {
        id: 'as-interest',
        label: 'Catalog Views',
        value: Number((Math.max(400, totalViews) / 1000).toFixed(1)),
        suffix: 'K',
        decimals: 1,
      },
    ],
  };
}
