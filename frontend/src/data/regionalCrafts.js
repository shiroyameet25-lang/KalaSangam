/**
 * Structured, data-driven regional craft metadata for KalaSangam Marketplace.
 * Powers the dynamic region header, "Famous Crafts from [Region]" strip,
 * and click-to-filter craft discovery — strictly tied to real productIds.
 */

export const REGION_META = {
  'West India': {
    id: 'West India',
    title: 'West India Crafts',
    statesLabel: 'Gujarat, Rajasthan, Maharashtra & Goa',
    states: ['Gujarat', 'Rajasthan', 'Maharashtra', 'Goa'],
  },
  'North India': {
    id: 'North India',
    title: 'North India Crafts',
    statesLabel: 'Punjab, Himachal Pradesh, Uttarakhand, Uttar Pradesh, Jammu & Kashmir & Ladakh',
    states: ['Punjab', 'Haryana', 'Himachal Pradesh', 'Uttarakhand', 'Uttar Pradesh', 'Jammu & Kashmir', 'Ladakh', 'Delhi'],
  },
  'South India': {
    id: 'South India',
    title: 'South India Crafts',
    statesLabel: 'Karnataka, Tamil Nadu, Kerala, Andhra Pradesh & Telangana',
    states: ['Karnataka', 'Tamil Nadu', 'Kerala', 'Andhra Pradesh', 'Telangana'],
  },
  'East India': {
    id: 'East India',
    title: 'East India Crafts',
    statesLabel: 'West Bengal, Odisha, Bihar & Jharkhand',
    states: ['West Bengal', 'Odisha', 'Bihar', 'Jharkhand'],
  },
  'Northeast India': {
    id: 'Northeast India',
    title: 'Northeast India Crafts',
    statesLabel: 'Assam, Nagaland, Meghalaya, Manipur, Mizoram, Tripura, Arunachal Pradesh & Sikkim',
    states: ['Assam', 'Meghalaya', 'Nagaland', 'Manipur', 'Mizoram', 'Tripura', 'Arunachal Pradesh', 'Sikkim'],
  },
  'Central India': {
    id: 'Central India',
    title: 'Central India Crafts',
    statesLabel: 'Madhya Pradesh & Chhattisgarh',
    states: ['Madhya Pradesh', 'Chhattisgarh'],
  },
};

export const REGIONAL_CRAFTS = {
  'West India': [
    {
      id: 'west-patola',
      name: 'Patola',
      region: 'West India',
      state: 'Gujarat',
      image: '/images/products/handloom/patan-patola-silk-saree.jpg',
      productSlugs: ['patan-patola-silk-saree', 'natural-indigo-handwoven-stole'],
    },
    {
      id: 'west-ajrakh',
      name: 'Ajrakh',
      region: 'West India',
      state: 'Gujarat',
      image: '/images/products/handloom/ajrakh-hand-block-saree.jpg',
      productSlugs: ['ajrakh-hand-block-saree', 'handwoven-cotton-dupatta', 'handloom-cotton-bedspread'],
    },
    {
      id: 'west-kutch-embroidery',
      name: 'Kutch Embroidery',
      region: 'West India',
      state: 'Gujarat',
      image: '/images/products/embroidery/kutch-mirror-work-cushion.jpg',
      productSlugs: ['kutch-mirror-work-cushion', 'rabari-geometric-wall-panel', 'kutch-embroidered-sling-bag', 'hand-painted-wall-art'],
    },
    {
      id: 'west-blue-pottery',
      name: 'Blue Pottery',
      region: 'West India',
      state: 'Rajasthan',
      image: '/images/products/pottery/jaipur-blue-pottery-vase.jpg',
      productSlugs: ['jaipur-blue-pottery-vase', 'blue-pottery-serving-platter', 'blue-pottery-tea-coasters', 'hand-painted-ceramic-planter'],
    },
    {
      id: 'west-kundan',
      name: 'Kundan & Lac',
      region: 'West India',
      state: 'Rajasthan',
      image: '/images/products/jewelry/kundan-artisan-earrings.jpg',
      productSlugs: ['kundan-artisan-earrings', 'lac-painted-bangle-set'],
    },
    {
      id: 'west-warli',
      name: 'Warli Art',
      region: 'West India',
      state: 'Maharashtra',
      image: '/images/products/paintings/warli-wall-art.jpg',
      productSlugs: ['warli-wall-art', 'embroidered-cushion-cover'],
    },
    {
      id: 'west-leather',
      name: 'Jodhpur & Kolhapuri Leather',
      region: 'West India',
      state: 'Rajasthan & Maharashtra',
      image: '/images/products/leather/jodhpur-leather-satchel.jpg',
      productSlugs: ['jodhpur-leather-satchel', 'leather-craft-tote', 'kolhapuri-leather-sandals', 'rajasthani-mojari-juttis'],
    },
  ],
  'North India': [
    {
      id: 'north-kashmiri-walnut',
      name: 'Kashmiri Walnut Woodcraft',
      region: 'North India',
      state: 'Jammu & Kashmir',
      image: '/images/products/wood/kashmiri-walnut-wood-box.jpg',
      productSlugs: ['kashmiri-walnut-wood-box'],
    },
    {
      id: 'north-kashmiri-embroidery',
      name: 'Kashmiri Pashmina & Sozni',
      region: 'North India',
      state: 'Jammu & Kashmir',
      image: '/images/products/handloom/kashmiri-sozni-pashmina-shawl.jpg',
      productSlugs: ['kashmiri-sozni-pashmina-shawl', 'ladakh-handwoven-wool-throw'],
    },
    {
      id: 'north-phulkari',
      name: 'Phulkari',
      region: 'North India',
      state: 'Punjab',
      image: '/images/products/embroidery/patiala-phulkari-silk-dupatta.jpg',
      productSlugs: ['patiala-phulkari-silk-dupatta', 'phulkari-festive-cushion-pair', 'phulkari-festive-potli-pack'],
    },
    {
      id: 'north-banarasi',
      name: 'Banarasi Silk',
      region: 'North India',
      state: 'Uttar Pradesh',
      image: '/images/products/handloom/banarasi-silk-zari-stole.jpg',
      productSlugs: ['banarasi-silk-zari-stole', 'varanasi-katan-silk-yardage'],
    },
    {
      id: 'north-chikankari',
      name: 'Chikankari & Zardozi',
      region: 'North India',
      state: 'Uttar Pradesh',
      image: '/images/products/home/chikankari-cushion-set.jpg',
      productSlugs: ['chikankari-cushion-set', 'lucknow-zardozi-cushion-panel', 'embroidered-hairpin-band'],
    },
    {
      id: 'north-himachali',
      name: 'Himachali Wool & Chamba',
      region: 'North India',
      state: 'Himachal Pradesh',
      image: '/images/products/regional/chamba-rumal-framed-textile.jpg',
      productSlugs: ['chamba-rumal-framed-textile', 'kullu-wool-geometric-shawl', 'kullu-handwoven-wool-cap'],
    },
  ],
  'South India': [
    {
      id: 'south-channapatna',
      name: 'Channapatna Toys',
      region: 'South India',
      state: 'Karnataka',
      image: '/images/products/wood/channapatna-wooden-pull-toy.jpg',
      productSlugs: ['channapatna-wooden-pull-toy', 'channapatna-nesting-dolls', 'wooden-craft-box'],
    },
    {
      id: 'south-mysuru-wood',
      name: 'Mysuru Woodcraft',
      region: 'South India',
      state: 'Karnataka',
      image: '/images/products/wood/hand-carved-wooden-elephant-sculpture.jpg',
      productSlugs: ['hand-carved-wooden-elephant-sculpture', 'neem-wood-salad-utensils', 'wooden-marble-coaster-set'],
    },
    {
      id: 'south-kalamkari',
      name: 'Kalamkari',
      region: 'South India',
      state: 'Andhra Pradesh',
      image: '/images/products/paintings/kalamkari-wall-hanging-scroll.jpg',
      productSlugs: ['kalamkari-wall-hanging-scroll', 'srikalahasti-painted-bookmark'],
    },
    {
      id: 'south-kerala-coir',
      name: 'Kerala Coir & Kasavu',
      region: 'South India',
      state: 'Kerala',
      image: '/images/products/gifts/artisan-housewarming-gift-hamper.jpg',
      productSlugs: ['kerala-kasavu-cotton-dupatta', 'coir-dining-floor-mat', 'kerala-bell-metal-lamp', 'artisan-housewarming-gift-hamper'],
    },
    {
      id: 'south-thanjavur-brass',
      name: 'Thanjavur Brassware',
      region: 'South India',
      state: 'Tamil Nadu',
      image: '/images/products/metal/heritage-brass-urli.jpg',
      productSlugs: ['heritage-brass-urli', 'brass-diya-set', 'copper-water-bottle', 'brass-pooja-thali-gift-set'],
    },
    {
      id: 'south-pochampally',
      name: 'Pochampally Ikat',
      region: 'South India',
      state: 'Telangana',
      image: '/images/products/handloom/pochampally-ikat-saree.jpg',
      productSlugs: ['pochampally-ikat-saree', 'ikat-textile-drop-necklace'],
    },
  ],
  'East India': [
    {
      id: 'east-pattachitra',
      name: 'Pattachitra & Palm Leaf',
      region: 'East India',
      state: 'Odisha',
      image: '/images/products/paintings/pattachitra-painting.jpg',
      productSlugs: ['pattachitra-painting', 'odisha-palm-leaf-wall-art', 'pipili-applique-table-runner'],
    },
    {
      id: 'east-madhubani',
      name: 'Madhubani',
      region: 'East India',
      state: 'Bihar',
      image: '/images/products/paintings/madhubani-folk-painting.jpg',
      productSlugs: ['madhubani-folk-painting', 'madhubani-tree-of-life', 'madhubani-favor-bookmark-set'],
    },
    {
      id: 'east-kantha',
      name: 'Kantha',
      region: 'East India',
      state: 'West Bengal',
      image: '/images/products/embroidery/kantha-layered-sofa-throw.jpg',
      productSlugs: ['kantha-embroidered-tote', 'kantha-layered-sofa-throw'],
    },
    {
      id: 'east-terracotta',
      name: 'Bankura Terracotta',
      region: 'East India',
      state: 'West Bengal',
      image: '/images/products/regional/bankura-terracotta-horse-pair.jpg',
      productSlugs: ['bankura-terracotta-horse-pair', 'terracotta-water-surahi', 'matte-black-clay-vase', 'festive-terracotta-diya-pack'],
    },
    {
      id: 'east-odisha-wood',
      name: 'Odisha Carved Wood',
      region: 'East India',
      state: 'Odisha',
      image: '/images/products/wood/odisha-carved-wood-panel.jpg',
      productSlugs: ['odisha-carved-wood-panel', 'teak-lotus-wall-carving', 'mango-wood-serving-tray'],
    },
  ],
  'Northeast India': [
    {
      id: 'ne-bamboo',
      name: 'Assamese Bamboo Craft',
      region: 'Northeast India',
      state: 'Assam',
      image: '/images/products/basketry/bamboo-storage-basket.jpg',
      productSlugs: ['bamboo-storage-basket', 'bamboo-wall-plate-trio', 'seagrass-lidded-laundry-bin', 'bamboo-dome-ceiling-lamp'],
    },
    {
      id: 'ne-muga',
      name: 'Assamese Handloom',
      region: 'Northeast India',
      state: 'Assam',
      image: '/images/products/handloom/assam-muga-silk-dupatta.jpg',
      productSlugs: ['assam-muga-silk-dupatta'],
    },
    {
      id: 'ne-cane',
      name: 'Cane Craft',
      region: 'Northeast India',
      state: 'Assam & Nagaland',
      image: '/images/products/home/cane-pendant-lamp.jpg',
      productSlugs: ['cane-pendant-lamp', 'cane-picnic-basket', 'cane-bread-bowl-set', 'bamboo-organizer-tray'],
    },
    {
      id: 'ne-naga',
      name: 'Naga Jewelry & Fiber',
      region: 'Northeast India',
      state: 'Nagaland',
      image: '/images/products/jewelry/beaded-tribal-necklace.jpg',
      productSlugs: ['beaded-tribal-necklace', 'braided-jute-utility-basket', 'naga-bamboo-rice-beer-mug'],
    },
  ],
  'Central India': [
    {
      id: 'central-gond',
      name: 'Gond Art',
      region: 'Central India',
      state: 'Madhya Pradesh',
      image: '/images/products/paintings/gond-original-canvas.jpg',
      productSlugs: ['gond-art-print', 'gond-original-canvas'],
    },
    {
      id: 'central-dhokra',
      name: 'Bastar Dhokra',
      region: 'Central India',
      state: 'Chhattisgarh',
      image: '/images/products/metal/dhokra-tribal-figurine.jpg',
      productSlugs: ['dhokra-tribal-figurine', 'dhokra-brass-musician-set', 'dhokra-brass-jewellery', 'bastar-coin-necklace'],
    },
    {
      id: 'central-bell-metal',
      name: 'Bell Metal Craft',
      region: 'Central India',
      state: 'Chhattisgarh',
      image: '/images/products/metal/bastar-bell-metal-oil-lamp.jpg',
      productSlugs: ['bastar-bell-metal-oil-lamp', 'hammered-brass-cuff-bangle'],
    },
    {
      id: 'central-tribal-wood',
      name: 'Tribal Woodcraft',
      region: 'Central India',
      state: 'Madhya Pradesh & Chhattisgarh',
      image: '/images/products/wood/bastar-carved-wooden-pillar-panel.jpg',
      productSlugs: ['bastar-tribal-wall-mask', 'bastar-carved-wooden-pillar-panel'],
    },
    {
      id: 'central-chanderi',
      name: 'Chanderi & Maheshwari Weaves',
      region: 'Central India',
      state: 'Madhya Pradesh',
      image: '/images/products/handloom/chanderi-silk-cotton-saree.jpg',
      productSlugs: ['chanderi-silk-cotton-saree', 'maheshwari-handloom-dupatta'],
    },
  ],
};

export const ALL_INDIA_FAMOUS_CRAFTS = [
  REGIONAL_CRAFTS['West India'][0], // Patola
  REGIONAL_CRAFTS['North India'][3], // Banarasi Silk
  REGIONAL_CRAFTS['South India'][0], // Channapatna Toys
  REGIONAL_CRAFTS['East India'][1], // Madhubani
  REGIONAL_CRAFTS['Northeast India'][0], // Assamese Bamboo Craft
  REGIONAL_CRAFTS['Central India'][0], // Gond Art
  REGIONAL_CRAFTS['West India'][3], // Blue Pottery
  REGIONAL_CRAFTS['East India'][0], // Pattachitra
];

export function getFamousCraftsForRegion(region) {
  if (!region || region === 'All Regions') return ALL_INDIA_FAMOUS_CRAFTS;
  return REGIONAL_CRAFTS[region] || [];
}
