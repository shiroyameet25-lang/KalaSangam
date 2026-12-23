import { ARTISAN_MAP, STATE_TO_REGION } from './artisans';
import { getCategoryById } from './categories';

function roundToTen(value) {
  return Math.max(50, Math.round(value / 10) * 10);
}

function makeBulkTiers(price, moq) {
  const tier2 = Math.max(moq + 4, 10);
  const tier3 = Math.max(tier2 + 10, 25);
  return [
    { minQuantity: 1, price },
    { minQuantity: tier2, price: roundToTen(price * 0.93) },
    { minQuantity: tier3, price: roundToTen(price * 0.87) },
  ];
}

// Tuple format:
// [slug, name, categoryId, subcategory, artisanId, price, unit, moq, stock,
//  material, dimensions, craftType, description, opts]
const RAW_PRODUCTS = [
  /* ===================== 1. HANDLOOM & TEXTILES (12) ===================== */
  ['ajrakh-hand-block-saree', 'Ajrakh Hand Block Print Saree', 'handloom-textiles', 'Handwoven Sarees', 'meera-devi', 3450, 'piece', 5, 42, 'Modal Cotton & Natural Indigo', '5.5m × 1.15m', 'Handwoven', 'Double-sided block-printed modal saree finished with natural madder and indigo dyes.', { images: ['/images/products/handloom/ajrakh-hand-block-saree.jpg'], featured: true, trending: true, rating: 4.9, views: 1180, color: 'Indigo & Madder' }],
  ['handwoven-cotton-dupatta', 'Handwoven Cotton Dupatta', 'handloom-textiles', 'Dupattas', 'meera-devi', 1499, 'piece', 5, 48, '100% Combed Handloom Cotton', '2.25m × 1.0m', 'Handwoven', 'Breathable ivory cotton dupatta accented with terracotta warp stripes and hand-twisted tassels.', { images: ['/images/products/handloom/handwoven-cotton-dupatta.jpg'], trending: true, rating: 4.9, views: 960, color: 'Ivory & Terracotta' }],
  ['banarasi-silk-zari-stole', 'Banarasi Silk Zari Stole', 'handloom-textiles', 'Stoles', 'imran-ansari', 3850, 'piece', 5, 32, 'Mulberry Silk & Tested Zari', '2.1m × 0.7m', 'Handwoven', 'Terracotta-red silk weave bordered in classic floral zari motifs for gifting and festive wear.', { images: ['/images/products/handloom/banarasi-silk-zari-stole.jpg'], featured: true, rating: 4.9, views: 920, color: 'Terracotta & Antique Gold' }],
  ['kutch-handwoven-cotton-saree', 'Kutch Handwoven Cotton Saree', 'handloom-textiles', 'Handwoven Sarees', 'kiranben-rabari', 4150, 'piece', 5, 5, 'Organic Rain-Fed Kala Cotton', '5.5m × 1.15m', 'Handwoven', 'Structured Kala cotton saree featuring crisp Bhujodi extra-weft geometric pallu bands.', { images: ['/images/products/handloom/kutch-handwoven-cotton-saree.jpg'], rating: 4.8, views: 710, color: 'Ecru & Charcoal' }],
  ['patan-patola-silk-saree', 'Patan Double-Ikat Patola Silk Saree', 'handloom-textiles', 'Handwoven Sarees', 'rekha-salvi', 28500, 'piece', 1, 4, 'Pure Mulberry Silk & Natural Dyes', '5.5m × 1.15m', 'Handwoven', 'Collector heirloom double-ikat silk saree aligned thread by thread in geometric floral lattices.', { images: ['/images/products/handloom/patan-patola-silk-saree.jpg'], noBulk: true, featured: true, rating: 5.0, views: 1090, color: 'Crimson & Forest' }],
  ['pochampally-ikat-saree', 'Pochampally Ikat Cotton Saree', 'handloom-textiles', 'Handwoven Sarees', 'padma-reddy', 3290, 'piece', 5, 38, 'Mercerized Handloom Cotton', '5.5m × 1.12m', 'Handwoven', 'Resist-dyed double-ikat cotton drape featuring stepped diamond geometry.', { images: ['/images/products/handloom/pochampally-ikat-saree.jpg'], rating: 4.8, views: 640, color: 'Teal & Mustard' }],
  ['assam-muga-silk-dupatta', 'Assam Muga Silk Dupatta', 'handloom-textiles', 'Dupattas', 'bimala-das', 6450, 'piece', 2, 16, 'Golden Wild Muga Silk', '2.35m × 0.92m', 'Handwoven', 'Lustrous golden wild-silk dupatta bordered cleanly with restrained floral motif bands.', { images: ['/images/products/handloom/assam-muga-silk-dupatta.jpg'], noBulk: true, trending: true, rating: 4.9, views: 780, color: 'Natural Champagne Gold' }],
  ['kerala-kasavu-cotton-dupatta', 'Kerala Kasavu Bordered Dupatta', 'handloom-textiles', 'Dupattas', 'lakshmi-nair', 1680, 'piece', 8, 56, 'Unbleached Cotton & Gold Thread', '2.3m × 0.95m', 'Handwoven', 'Calm unbleached handloom dupatta edged cleanly with fine golden temple borders.', { images: ['/images/products/handloom/kerala-kasavu-cotton-dupatta.jpg'], rating: 4.7, views: 430, color: 'Ivory & Soft Gold' }],
  ['natural-indigo-handwoven-stole', 'Natural Indigo Handwoven Stole', 'handloom-textiles', 'Stoles', 'rekha-salvi', 1380, 'piece', 10, 74, 'Cotton-Silk & Indigo Vat Dye', '2.0m × 0.65m', 'Handwoven', 'Lightweight vat-dyed indigo stole woven with fine raw silk borders for all-season wear.', { images: ['/images/products/handloom/natural-indigo-handwoven-stole.jpg'], rating: 4.8, views: 540, color: 'Deep Indigo' }],
  ['kullu-wool-geometric-shawl', 'Kullu Handloom Geometric Shawl', 'handloom-textiles', 'Shawls', 'devika-thakur', 4450, 'piece', 4, 24, 'Himalayan Highland Wool', '2.1m × 1.0m', 'Handwoven', 'Warm timber-loom wool shawl bordered with traditional colorful mountain stripes.', { images: ['/images/products/handloom/kullu-wool-geometric-shawl.jpg'], rating: 4.8, views: 615, color: 'Oatmeal & Rust Bands' }],
  ['khadi-unbleached-cotton-yardage', 'Hand-Spun Khadi Cotton Yardage', 'handloom-textiles', 'Cotton Textiles', 'meera-devi', 460, 'meter', 10, 210, '100% Hand-Spun Khadi Cotton', '112cm width per meter', 'Handwoven', 'Airy unbleached cotton cloth suited for boutique shirts, kurtas, and home drapery.', { images: ['/images/products/handloom/khadi-unbleached-cotton-yardage.jpg'], rating: 4.7, views: 390, color: 'Raw Ecru' }],
  ['varanasi-katan-silk-yardage', 'Varanasi Katan Silk Brocade Fabric', 'handloom-textiles', 'Silk Textiles', 'imran-ansari', 2150, 'meter', 5, 48, 'Pure Katan Silk & Zari Weft', '112cm width per meter', 'Handwoven', 'Richly woven silk yardage crafted for festive tailoring, jackets, and heirloom cushions.', { images: ['/images/products/handloom/varanasi-katan-silk-yardage.jpg'], rating: 4.9, views: 520, color: 'Deep Emerald & Gold' }],
  ['handloom-cotton-bedspread', 'Handwoven Slub Cotton Bedspread', 'handloom-textiles', 'Home Textiles', 'meera-devi', 2680, 'piece', 4, 30, '100% Heavy Handloom Cotton', '225cm × 260cm (Queen)', 'Handwoven', 'Soft breathable handloom cotton bedspread finished neatly with woven border stripes and tassels.', { images: ['/images/products/handloom/handloom-cotton-bedspread.jpg'], rating: 4.8, views: 485, color: 'Oatmeal & Madder' }],

  /* ================= 2. EMBROIDERY & TEXTILE CRAFTS (9) ================== */
  ['embroidered-cushion-cover', 'Embroidered Cotton Cushion Cover', 'embroidery-textile', 'Textile Decor', 'sunita-deshmukh', 780, 'piece', 10, 82, 'Slub Cotton & Cotton Thread', '40cm × 40cm', 'Hand-Embroidered', 'Calm everyday cushion cover highlighted with rhythmic hand-stitched terracotta bands.', { images: ['/images/products/embroidery/embroidered-cushion-cover.jpg'], rating: 4.6, views: 470, color: 'Sand & Rust' }],
  ['kutch-mirror-work-cushion', 'Kutch Mirror Work Cushion Cover', 'embroidery-textile', 'Mirror Work', 'kiranben-rabari', 1240, 'piece', 6, 44, 'Heavy Cotton & Glass Mirrors', '45cm × 45cm', 'Hand-Embroidered', 'Geometric Rabari mirror-work cushion backed with concealed cotton zip closure.', { images: ['/images/products/embroidery/kutch-mirror-work-cushion.jpg'], featured: true, trending: true, rating: 4.9, views: 830, color: 'Black, Rust & Ochre' }],
  ['rabari-geometric-wall-panel', 'Rabari Kutch Embroidered Runner', 'embroidery-textile', 'Kutch Embroidery', 'kiranben-rabari', 2180, 'piece', 4, 22, 'Handloom Cotton & Silk Floss', '180cm × 35cm', 'Hand-Embroidered', 'Fine chain-stitch dining runner echoing desert nomad patterns across heavy natural cotton.', { images: ['/images/products/embroidery/rabari-geometric-wall-panel.jpg'], rating: 4.8, views: 510, color: 'Indigo & Terracotta' }],
  ['patiala-phulkari-silk-dupatta', 'Patiala Bagh Phulkari Dupatta', 'embroidery-textile', 'Phulkari', 'harpreet-kaur', 3650, 'piece', 4, 30, 'Silk-Cotton Base & Silk Floss', '2.35m × 0.98m', 'Hand-Embroidered', 'Dense darn-stitched geometric floral dupatta radiating saffron, madder, and emerald hues.', { images: ['/images/products/embroidery/patiala-phulkari-silk-dupatta.jpg'], trending: true, rating: 4.9, views: 740, color: 'Saffron & Deep Red' }],
  ['phulkari-festive-cushion-pair', 'Phulkari Embroidered Cushion Duo', 'embroidery-textile', 'Phulkari', 'harpreet-kaur', 1650, 'set', 5, 36, 'Cotton Blend & Untwisted Floss', '40cm × 40cm each', 'Hand-Embroidered', 'Pair of sunny hand-embroidered cushions tailored for lounges and festive seating.', { images: ['/images/products/embroidery/phulkari-festive-cushion-pair.jpg'], rating: 4.7, views: 410, color: 'Marigold & Plum' }],
  ['kantha-embroidered-tote', 'Kantha Embroidered Tote', 'embroidery-textile', 'Hand-Embroidered Bags', 'ananya-saha', 1320, 'piece', 8, 52, 'Layered Cotton & Kantha Stitch', '38cm × 34cm × 10cm', 'Hand-Embroidered', 'Sturdy reversible cotton carryall quilted with crisp running Kantha stitches by hand.', { images: ['/images/products/embroidery/kantha-embroidered-tote.jpg'], rating: 4.8, views: 670, color: 'Indigo Patchwork' }],
  ['kantha-layered-sofa-throw', 'Kantha Hand-Quilted Sofa Throw', 'embroidery-textile', 'Kantha', 'ananya-saha', 2890, 'piece', 4, 26, 'Reclaimed Cotton Layers', '210cm × 145cm', 'Hand-Embroidered', 'Soft breathable heirloom quilt displaying fine rhythmic hand stitching across warm tones.', { images: ['/images/products/embroidery/kantha-layered-sofa-throw.jpg'], rating: 4.8, views: 540, color: 'Warm Clay & Ecru' }],
  ['pipili-applique-table-runner', 'Pipili Cutwork Applique Runner', 'embroidery-textile', 'Applique', 'subhadra-mohapatra', 1420, 'piece', 6, 38, 'Dyed Cotton Patches & Thread', '165cm × 34cm', 'Applique', 'Layered coastal applique table runner stitched carefully with crisp scalloped borders.', { images: ['/images/products/embroidery/pipili-applique-table-runner.jpg'], rating: 4.7, views: 360, color: 'Maroon & Cream' }],
  ['kutch-embroidered-sling-bag', 'Kutch Hand-Embroidered Sling Bag', 'embroidery-textile', 'Hand-Embroidered Bags', 'kiranben-rabari', 1740, 'piece', 5, 29, 'Canvas Cotton, Mirrors & Tassels', '28cm × 24cm × 8cm', 'Hand-Embroidered', 'Structured everyday crossbody bag accented with bold handmade Rabari stitchwork.', { images: ['/images/products/embroidery/kutch-embroidered-sling-bag.jpg'], rating: 4.8, views: 590, color: 'Charcoal & Crimson' }],

  /* ====================== 3. POTTERY & CERAMICS (11) ===================== */
  ['terracotta-decorative-pot', 'Terracotta Decorative Pot', 'pottery-ceramics', 'Terracotta', 'rameshwar-prajapati', 850, 'piece', 10, 64, 'Natural Riverbed Terracotta Clay', '24cm × 20cm', 'Wheel-Thrown', 'Wheel-thrown terracotta vessel finished with crisp hand-painted geometric rim strokes.', { images: ['/images/products/pottery/terracotta-decorative-pot.jpg'], featured: true, trending: true, rating: 4.8, views: 1020, color: 'Burnt Terracotta & White' }],
  ['jaipur-blue-pottery-vase', 'Jaipur Blue Pottery Vase', 'pottery-ceramics', 'Blue Pottery', 'devendra-kumawat', 2450, 'piece', 4, 28, 'Quartz Stone Powder & Cobalt Glaze', '26cm × 15cm', 'Hand-Painted', 'Hand-painted quartz ceramic floral vase in cobalt, turquoise, and ivory satin glaze.', { images: ['/images/products/pottery/jaipur-blue-pottery-vase.jpg'], featured: true, trending: true, rating: 4.9, views: 1140, color: 'Cobalt & Ivory' }],
  ['terracotta-serving-bowl', 'Terracotta Serving Bowl', 'pottery-ceramics', 'Terracotta', 'rameshwar-prajapati', 790, 'piece', 8, 52, 'Burnished Food-Safe Terracotta', '23cm × 10cm', 'Wheel-Thrown', 'Warm hand-burnished serving bowl crafted for slow-cooked stews and rustic dining tables.', { images: ['/images/products/pottery/terracotta-serving-bowl.jpg'], rating: 4.7, views: 480, color: 'Matte Brick Red' }],
  ['terracotta-water-surahi', 'Cooling Terracotta Surahi Pitcher', 'pottery-ceramics', 'Decorative Pottery', 'ananya-saha', 680, 'piece', 8, 44, 'Porous Kiln-Fired Terracotta', '30cm × 16cm (1.5L)', 'Wheel-Thrown', 'Long-neck naturally cooling water vessel with fitted clay lid and ribbed shoulder detail.', { images: ['/images/products/pottery/terracotta-water-surahi.jpg'], rating: 4.7, views: 410, color: 'Sienna Clay' }],
  ['blue-pottery-serving-platter', 'Blue Pottery Floral Serving Platter', 'pottery-ceramics', 'Blue Pottery', 'devendra-kumawat', 1960, 'piece', 5, 30, 'Quartz Ceramic & Mineral Glaze', '32cm diameter', 'Hand-Painted', 'Low-fire glazed round serving dish hand-brushed with classic Jaipur lotus vines.', { images: ['/images/products/pottery/blue-pottery-serving-platter.jpg'], rating: 4.8, views: 530, color: 'Azure & Cream' }],
  ['blue-pottery-tea-coasters', 'Blue Pottery Tile Coaster Set', 'pottery-ceramics', 'Ceramic Tableware', 'devendra-kumawat', 860, 'set', 10, 68, 'Glazed Quartz Ceramic & Cork Base', '10cm × 10cm (set of 4)', 'Hand-Painted', 'Four heat-resistant hand-painted ceramic coasters backed neatly with soft cork.', { images: ['/images/products/pottery/blue-pottery-tea-coasters.jpg'], rating: 4.8, views: 460, color: 'Turquoise & Mustard' }],
  ['stoneware-ceramic-tea-set', 'Speckled Stoneware Tea Tumbler Set', 'pottery-ceramics', 'Ceramic Tableware', 'rameshwar-prajapati', 1260, 'set', 6, 42, 'Lead-Free Glazed Stoneware', '8cm × 9cm (set of 4)', 'Wheel-Thrown', 'Tactile cafe-ready ceramic cups dipped in matte oatmeal ash glaze.', { images: ['/images/products/pottery/stoneware-ceramic-tea-set.jpg'], rating: 4.9, views: 620, color: 'Speckled Oat' }],
  ['hand-painted-ceramic-planter', 'Hand-Painted Ceramic Planter', 'pottery-ceramics', 'Planters', 'devendra-kumawat', 1180, 'piece', 6, 38, 'Quartz Ceramic with Drain Hole', '17cm × 15cm', 'Hand-Painted', 'Indoor ceramic planter painted with minimal leaf motifs for sunny windowsills.', { images: ['/images/products/pottery/hand-painted-ceramic-planter.jpg'], rating: 4.8, views: 515, color: 'Ivory & Sage' }],
  ['ribbed-clay-balcony-planter', 'Ribbed Terracotta Balcony Planter', 'pottery-ceramics', 'Planters', 'rameshwar-prajapati', 620, 'piece', 12, 86, 'Breathable Kiln Terracotta', '18cm × 16cm', 'Wheel-Thrown', 'Hand-ribbed terracotta pot paired cleanly with its matching water catch saucer.', { images: ['/images/products/pottery/ribbed-clay-balcony-planter.jpg'], rating: 4.7, views: 375, color: 'Raw Earth Red' }],
  ['matte-black-clay-vase', 'Long-Neck Smoked Clay Floor Vase', 'pottery-ceramics', 'Vases', 'ananya-saha', 1640, 'piece', 4, 22, 'Reduced-Fired Black Clay', '36cm × 16cm', 'Wheel-Thrown', 'Sculptural matte charcoal vase ideal for dried grasses and serene minimalist corners.', { images: ['/images/products/pottery/matte-black-clay-vase.jpg'], rating: 4.8, views: 495, color: 'Smoked Charcoal' }],
  ['festive-terracotta-diya-pack', 'Hand-Dotted Terracotta Diya Set', 'pottery-ceramics', 'Diyas', 'ananya-saha', 320, 'set', 20, 140, 'Natural Clay & Mineral Paint', '7cm diameter (set of 6)', 'Hand-Painted', 'Warm red clay diyas brushed neatly with chalk-white and saffron dot patterns.', { images: ['/images/products/pottery/festive-terracotta-diya-pack.jpg'], rating: 4.8, views: 560, color: 'Clay, White & Gold' }],

  /* ========================= 4. WOOD CRAFTS (9) ========================== */
  ['odisha-carved-wood-panel', 'Odisha Carved Keepsake Box', 'wood-crafts', 'Wooden Boxes', 'subhadra-mohapatra', 1950, 'piece', 3, 18, 'Seasoned Gambhar Hardwood', '24cm × 16cm × 9cm', 'Hand-Carved', 'Chiselled keepsake box displaying traditional coastal scroll reliefs in warm walnut wax.', { images: ['/images/products/wood/odisha-carved-wood-panel.jpg'], rating: 4.7, views: 430, color: 'Warm Walnut' }],
  ['wooden-craft-box', 'Mysuru Lacquered Craft Box', 'wood-crafts', 'Wooden Boxes', 'harish-gowda', 1650, 'piece', 5, 0, 'Hale Wood & Natural Lac', '18cm × 14cm × 8cm', 'Hand-Turned', 'Smooth lathe-turned wooden trinket box sealed with glossy natural lac bands.', { images: ['/images/products/wood/wooden-craft-box.jpg'], rating: 4.8, views: 510, color: 'Chestnut & Ochre' }],
  ['kashmiri-walnut-wood-box', 'Kashmiri Walnut Wood Box', 'wood-crafts', 'Wooden Boxes', 'farooq-wani', 4850, 'piece', 2, 12, 'Aged Kashmiri Walnut Timber', '26cm × 18cm × 10cm', 'Hand-Carved', 'Deeply hand-carved chinar leaf jewelry box lined smoothly inside with soft felt.', { images: ['/images/products/wood/kashmiri-walnut-wood-box.jpg'], noBulk: true, featured: true, rating: 4.9, views: 790, color: 'Dark Walnut Grain' }],
  ['channapatna-wooden-pull-toy', 'Channapatna Wooden Pull Toy', 'wood-crafts', 'Toys', 'harish-gowda', 940, 'piece', 8, 60, 'Hale Wood & Vegetable Lac Dyes', '18cm × 14cm', 'Hand-Turned', 'Child-safe wooden pull-along heirloom toy colored solely with turmeric and indigo lac.', { images: ['/images/products/wood/channapatna-wooden-pull-toy.jpg', '/images/products/wood/channapatna-wooden-pull-toy-detail.jpg'], trending: true, rating: 4.9, views: 680, color: 'Saffron, Rust & Teal' }],
  ['channapatna-nesting-dolls', 'Lacquered Wooden Stacking Toy Set', 'wood-crafts', 'Toys', 'harish-gowda', 1080, 'set', 6, 48, 'Soft Ivory Wood & Natural Lac', '16cm stacked', 'Hand-Turned', 'Smooth ring-stacking playset turned carefully without sharp edges or synthetic paints.', { images: ['/images/products/wood/channapatna-nesting-dolls.jpg'], rating: 4.8, views: 420, color: 'Warm Primary Earth' }],
  ['neem-wood-salad-utensils', 'Neem Wood Salad Server Pair', 'wood-crafts', 'Kitchenware', 'harish-gowda', 540, 'set', 12, 95, 'Reclaimed Neem Timber & Beeswax', '28cm length', 'Hand-Carved', 'Naturally antibacterial wooden serving spoon and fork oiled with food-grade beeswax.', { images: ['/images/products/wood/neem-wood-salad-utensils.jpg'], rating: 4.7, views: 450, color: 'Golden Teak Tone' }],
  ['teak-lotus-wall-carving', 'Hand-Carved Teak Lotus Panel', 'wood-crafts', 'Decorative Carving', 'subhadra-mohapatra', 6250, 'piece', 1, 7, 'Seasoned Indian Teak', '60cm × 30cm × 4cm', 'Hand-Carved', 'Architectural relief wall panel chiselled slowly from a single seasoned teak plank.', { images: ['/images/products/wood/teak-lotus-wall-carving.jpg'], noBulk: true, rating: 4.9, views: 610, color: 'Antique Teak' }],
  ['mango-wood-serving-tray', 'Scalloped Carved Wooden Tray', 'wood-crafts', 'Servingware', 'subhadra-mohapatra', 1480, 'piece', 5, 42, 'Seasoned Mango Wood & Brass', '40cm × 26cm × 4cm', 'Hand-Carved', 'Hospitality serving tray fitted with carved raised edges and solid brass side handles.', { images: ['/images/products/wood/mango-wood-serving-tray.jpg'], rating: 4.8, views: 540, color: 'Honey Walnut' }],
  ['wooden-desk-organizer-stand', 'Carved Hardwood Spice & Tea Caddy', 'wood-crafts', 'Utility Crafts', 'arjun-meghwal', 1580, 'piece', 6, 36, 'Sheesham Rosewood & Glass Lid', '21cm diameter × 7cm', 'Hand-Turned', 'Seven-compartment heirloom utility box fitted with snug brass latch and miniature scoop.', { images: ['/images/products/wood/wooden-desk-organizer-stand.jpg'], rating: 4.8, views: 495, color: 'Deep Rosewood' }],
  ['hand-carved-wooden-elephant-sculpture', 'Carved Rosewood Elephant Sculpture', 'wood-crafts', 'Wooden Sculptures', 'harish-gowda', 3450, 'piece', 2, 10, 'Seasoned Karnataka Hardwood', '22cm × 16cm', 'Hand-Carved', 'Hand-chiselled sculptural elephant figure showcasing smooth oil-rubbed wood grain detailing.', { images: ['/images/products/wood/hand-carved-wooden-elephant-sculpture.jpg'], noBulk: true, rating: 4.9, views: 540, color: 'Rich Walnut Brown' }],

  /* ========================= 5. METAL CRAFTS (9) ========================= */
  ['heritage-brass-urli', 'Hammered Brass Temple Urli', 'metal-crafts', 'Brassware', 'selvi-natarajan', 2890, 'piece', 3, 4, 'Solid Forged Sheet Brass', '32cm diameter × 9cm', 'Hammered Metal', 'Low sculptural brass water bowl accompanied by finely planished traditional handles.', { images: ['/images/products/metal/heritage-brass-urli.jpg'], featured: true, trending: true, rating: 4.9, views: 980, color: 'Antique Brass' }],
  ['dhokra-tribal-figurine', 'Dhokra Tribal Figurine', 'metal-crafts', 'Dhokra', 'sukdev-karmakar', 2380, 'piece', 4, 24, 'Recycled Brass Alloy & Beeswax', '18cm height', 'Lost-Wax Casting', 'One-of-a-kind lost-wax cast metal sculpture celebrating coiled tribal wire artistry.', { images: ['/images/products/metal/dhokra-tribal-figurine.jpg'], rating: 4.9, views: 690, color: 'Oxidized Bronze' }],
  ['dhokra-brass-musician-set', 'Bastar Dhokra Musician Trio', 'metal-crafts', 'Dhokra', 'sukdev-karmakar', 3650, 'set', 2, 14, 'Hand-Cast Brass Alloy', '15cm each (set of 3)', 'Lost-Wax Casting', 'Collectible trio of folk musicians cast individually using ancient earthen clay molds.', { images: ['/images/products/metal/dhokra-brass-musician-set.jpg'], noBulk: true, rating: 4.9, views: 540, color: 'Aged Bronze-Gold' }],
  ['brass-diya-set', 'Handcrafted Brass Diya Set', 'metal-crafts', 'Brassware', 'selvi-natarajan', 1180, 'set', 6, 4, 'Solid Cast Brass', '9cm diameter (set of 4)', 'Hammered Metal', 'Weighted lotus-petal brass lamps machined and hand-buffed for steady festive flames.', { images: ['/images/products/metal/brass-diya-set.jpg'], trending: true, rating: 4.9, views: 725, color: 'Temple Gold Brass' }],
  ['kerala-bell-metal-lamp', 'Kerala Kansa Bell Metal Lamp', 'metal-crafts', 'Bell Metal', 'lakshmi-nair', 2650, 'piece', 4, 26, 'Traditional Kansa Bell Metal', '28cm height', 'Cast Metal', 'Balanced standing oil lamp polished gently to develop warm heirloom luster with age.', { images: ['/images/products/metal/kerala-bell-metal-lamp.jpg'], rating: 4.8, views: 510, color: 'Golden Bronze' }],
  ['bell-metal-serving-bowl', 'Hammered Kansa Serving Bowl', 'metal-crafts', 'Bell Metal', 'lakshmi-nair', 1840, 'piece', 5, 32, 'Tin-Copper Bell Metal Alloy', '20cm diameter × 8cm', 'Hammered Metal', 'Acoustic hand-forged dining bowl suited for festive spreads and boutique hospitality.', { images: ['/images/products/metal/bell-metal-serving-bowl.jpg'], rating: 4.8, views: 390, color: 'Warm Champagne Metal' }],
  ['copper-water-bottle', 'Hammered Copper Water Bottle', 'metal-crafts', 'Copper Crafts', 'selvi-natarajan', 1290, 'piece', 10, 74, 'Food-Grade Pure Copper', '25cm height (950ml)', 'Hammered Metal', 'Seamless hand-beaten copper bottle finished with leak-resistant threaded brass cap.', { images: ['/images/products/metal/copper-water-bottle.jpg'], trending: true, rating: 4.8, views: 790, color: 'Burnished Copper' }],
  ['brass-sunburst-wall-decor', 'Embossed Brass Sunburst Medallion', 'metal-crafts', 'Metal Decor', 'selvi-natarajan', 2240, 'piece', 4, 20, 'Antiqued Sheet Brass', '38cm diameter', 'Hammered Metal', 'Hand-punched circular wall plaque that catches warm ambient candlelight cleanly.', { images: ['/images/products/metal/brass-sunburst-wall-decor.jpg'], rating: 4.8, views: 440, color: 'Brushed Brass' }],
  ['copper-serving-tumblers', 'Hammered Copper Tumbler Pair', 'metal-crafts', 'Metal Utensils', 'selvi-natarajan', 980, 'set', 10, 68, 'Pure Sheet Copper', '320ml each (pair)', 'Hammered Metal', 'Ergonomic water tumblers shaped smoothly with subtle matte hammer marks.', { images: ['/images/products/metal/copper-serving-tumblers.jpg'], rating: 4.7, views: 410, color: 'Rose Copper' }],

  /* =================== 6. JEWELRY & ACCESSORIES (11) ===================== */
  ['dhokra-brass-jewellery', 'Dhokra Brass Cuff & Pendant', 'jewelry-accessories', 'Bracelets', 'sukdev-karmakar', 1450, 'piece', 10, 54, 'Nickel-Free Solid Brass', 'Adjustable cuff & 45cm cord', 'Hammered Metal', 'Minimalist hand-hammered brass cuff paired cleanly with a small sculpted pendant.', { images: ['/images/products/jewelry/dhokra-brass-jewellery.jpg'], featured: true, rating: 4.8, views: 720, color: 'Matte Gold Brass' }],
  ['kundan-artisan-earrings', 'Jaipur Hand-Set Kundan Earrings', 'jewelry-accessories', 'Earrings', 'devendra-kumawat', 1680, 'pair', 10, 42, 'Brass Base & Uncut Glass Stones', '5.2cm drop', 'Hand-Set Jewelry', 'Lightweight ceremonial drop earrings finished cleanly with tiny pearl clusters.', { images: ['/images/products/jewelry/kundan-artisan-earrings.jpg'], trending: true, rating: 4.9, views: 810, color: 'Antique Gold & Ivory' }],
  ['terracotta-painted-jhumkas', 'Hand-Painted Terracotta Earrings', 'jewelry-accessories', 'Earrings', 'ananya-saha', 420, 'pair', 20, 120, 'Kiln-Baked Clay & Brass Hooks', '5.5cm drop', 'Hand-Painted', 'Featherweight sculpted clay jhumkas brushed delicately with ochre and indigo strokes.', { images: ['/images/products/jewelry/terracotta-painted-jhumkas.jpg'], rating: 4.7, views: 540, color: 'Terracotta & Cream' }],
  ['beaded-tribal-necklace', 'Beaded Tribal Necklace', 'jewelry-accessories', 'Tribal Jewelry', 'rohit-ao', 1180, 'piece', 10, 8, 'Glass Beads, Brass & Cotton Cord', '46cm adjustable', 'Hand-Beaded', 'Multi-strand collar strung by hand in muted carnelian, bone, and aged brass spacers.', { images: ['/images/products/jewelry/beaded-tribal-necklace.jpg'], trending: true, rating: 4.8, views: 640, color: 'Carnelian & Brass' }],
  ['bastar-coin-necklace', 'Bastar Tribal Coin Statement Necklace', 'jewelry-accessories', 'Necklaces', 'sukdev-karmakar', 1390, 'piece', 10, 38, 'Cast Brass & Braided Cord', '48cm adjustable', 'Lost-Wax Casting', 'Layered antique-toned metal pendant necklace suspended on soft cotton braids.', { images: ['/images/products/jewelry/bastar-coin-necklace.jpg'], rating: 4.8, views: 480, color: 'Oxidized Brass' }],
  ['lac-painted-bangle-set', 'Jaipur Lac Artisan Bangle Set', 'jewelry-accessories', 'Bangles', 'rekha-salvi', 760, 'set', 15, 76, 'Natural Lac & Brass Foil', 'Assorted Sizes (set of 4)', 'Hand-Painted', 'Glossy sculpted wrist stack inlaid with delicate metallic dots and floral bands.', { images: ['/images/products/jewelry/lac-painted-bangle-set.jpg'], rating: 4.7, views: 430, color: 'Ruby, Ivory & Gold' }],
  ['glass-seed-bead-choker', 'Woven Seed-Bead Collar Necklace', 'jewelry-accessories', 'Beaded Jewelry', 'kiranben-rabari', 940, 'piece', 12, 56, 'Czech Glass Beads & Thread', '38cm + tie cord', 'Hand-Beaded', 'Intricate geometric chevron collar woven slowly bead by bead in warm earthy tones.', { images: ['/images/products/jewelry/glass-seed-bead-choker.jpg'], rating: 4.8, views: 455, color: 'Ochre, Teal & Cream' }],
  ['ikat-textile-drop-necklace', 'Pochampally Ikat Beaded Necklace', 'jewelry-accessories', 'Necklaces', 'padma-reddy', 640, 'piece', 15, 68, 'Upcycled Ikat Cotton & Wood', '48cm adjustable', 'Handwoven', 'Fabric-wrapped cotton beads arranged lightly for playful everyday styling.', { images: ['/images/products/jewelry/ikat-textile-drop-necklace.jpg'], rating: 4.6, views: 340, color: 'Coral & Indigo' }],
  ['hammered-brass-cuff-bangle', 'Minimal Hammered Brass Cuff', 'jewelry-accessories', 'Bracelets', 'sukdev-karmakar', 580, 'piece', 15, 84, 'Nickel-Free Forged Brass', 'Adjustable open cuff', 'Hammered Metal', 'Clean everyday open bracelet featuring subtle organic hand-forged dimples.', { images: ['/images/products/jewelry/hammered-brass-cuff-bangle.jpg'], rating: 4.7, views: 390, color: 'Brushed Brass' }],
  ['embroidered-hairpin-band', 'Embroidered Cotton Hairband', 'jewelry-accessories', 'Hair Accessories', 'naseem-bano', 380, 'piece', 20, 96, 'Chikankari Cotton & Soft Band', 'One size fits most', 'Hand-Embroidered', 'Padded soft cotton headband finished with fine tonal shadow-work petals.', { images: ['/images/products/jewelry/embroidered-hairpin-band.jpg'], rating: 4.6, views: 295, color: 'Ivory & Sage' }],
  ['brass-leaf-coat-brooch', 'Hand-Cast Brass Leaf Brooch', 'jewelry-accessories', 'Brooches', 'lakshmi-nair', 490, 'piece', 15, 72, 'Solid Brass Pin & Clasp', '6.5cm × 2.8cm', 'Cast Metal', 'Minimalist jacket and shawl clasp modeled softly on native cardamom leaves.', { images: ['/images/products/jewelry/brass-leaf-coat-brooch.jpg'], rating: 4.7, views: 310, color: 'Matte Antique Gold' }],

  /* ================= 7. BASKETRY & NATURAL FIBER (9) ===================== */
  ['bamboo-storage-basket', 'Bamboo Storage Basket', 'basketry-natural-fiber', 'Storage Baskets', 'bimala-das', 1200, 'piece', 10, 36, 'Seasoned Assam Bamboo & Cane', '28cm × 28cm × 26cm', 'Hand-Woven Cane', 'Tight diagonal-weave bamboo organizer reinforced with integrated cutaway side handles.', { images: ['/images/products/basketry/bamboo-storage-basket.jpg'], featured: true, trending: true, rating: 4.8, views: 940, color: 'Natural Honey Straw' }],
  ['cane-picnic-basket', 'Cane Picnic Basket', 'basketry-natural-fiber', 'Cane Baskets', 'bimala-das', 2490, 'piece', 5, 22, 'Split Rattan Cane & Brass Clasp', '42cm × 28cm × 22cm', 'Hand-Woven Cane', 'Hinged-lid woven picnic hamper crafted lightly for resorts, gifting, and outdoor lunches.', { images: ['/images/products/basketry/cane-picnic-basket.jpg'], rating: 4.9, views: 620, color: 'Golden Rattan' }],
  ['bamboo-organizer-tray', 'Bamboo Storage Organizer', 'basketry-natural-fiber', 'Bamboo Baskets', 'rohit-ao', 980, 'piece', 12, 54, 'Flame-Cured Mountain Bamboo', '34cm × 22cm × 10cm', 'Hand-Woven Cane', 'Three-section open tabletop organizer suited for desks, vanity shelves, and hotel suites.', { images: ['/images/products/basketry/bamboo-organizer-tray.jpg'], rating: 4.8, views: 480, color: 'Smoked Amber Cane' }],
  ['jute-market-tote', 'Jute Market Tote', 'basketry-natural-fiber', 'Natural Fiber Bags', 'ananya-saha', 680, 'piece', 15, 92, 'Natural Braided Jute & Cotton', '40cm × 36cm × 14cm', 'Hand-Braided', 'Reinforced reusable grocery and beach carryall with wide soft-stitched cotton straps.', { images: ['/images/products/basketry/jute-market-tote.jpg'], rating: 4.8, views: 610, color: 'Natural Jute & Cream' }],
  ['braided-jute-utility-basket', 'Jute Utility Basket', 'basketry-natural-fiber', 'Jute Crafts', 'rohit-ao', 890, 'piece', 10, 62, 'Heavy Coiled Jute Cord', '30cm diameter × 24cm', 'Hand-Braided', 'Soft-sided floor organizer crafted for folded throws, magazines, or nursery storage.', { images: ['/images/products/basketry/braided-jute-utility-basket.jpg'], rating: 4.7, views: 440, color: 'Warm Oat Jute' }],
  ['bamboo-wall-plate-trio', 'Woven Bamboo Wall Decor Set', 'basketry-natural-fiber', 'Bamboo Decor', 'bimala-das', 1740, 'set', 6, 30, 'Split Bamboo & Natural Dye', '25 / 32 / 38cm (set of 3)', 'Hand-Woven Cane', 'Flat radial woven wall baskets displaying subtle charcoal and cream geometric rings.', { images: ['/images/products/basketry/bamboo-wall-plate-trio.jpg'], rating: 4.8, views: 515, color: 'Straw & Charcoal' }],
  ['cane-bread-bowl-set', 'Nested Cane Serving Baskets', 'basketry-natural-fiber', 'Cane Baskets', 'bimala-das', 1320, 'set', 10, 44, 'Smooth Natural Cane', '22 / 26 / 30cm (set of 3)', 'Hand-Woven Cane', 'Stackable shallow cane bowls woven smoothly for breads, fruit counters, and cafes.', { images: ['/images/products/basketry/cane-bread-bowl-set.jpg'], rating: 4.7, views: 390, color: 'Light Honey Cane' }],
  ['coir-dining-floor-mat', 'Braided Coir & Jute Floor Mat', 'basketry-natural-fiber', 'Mats', 'lakshmi-nair', 1150, 'piece', 10, 48, 'Natural Coconut Coir & Jute', '90cm × 60cm', 'Hand-Braided', 'Dense tactile entryway mat stitched neatly without synthetic backing or rubber dyes.', { images: ['/images/products/basketry/coir-dining-floor-mat.jpg'], rating: 4.7, views: 370, color: 'Raw Coconut Tan' }],
  ['sabai-grass-lidded-box', 'Sabai Grass Storage Basket', 'basketry-natural-fiber', 'Storage Baskets', 'subhadra-mohapatra', 760, 'piece', 12, 0, 'Coiled Sabai Grass & Cotton', '20cm × 14cm', 'Hand-Woven Cane', 'Compact lidded shelf basket finished cleanly in warm spiral terracotta trim.', { images: ['/images/products/basketry/sabai-grass-lidded-box.jpg'], rating: 4.7, views: 335, color: 'Oat & Terracotta' }],

  /* ================= 8. LEATHER & TRADITIONAL CRAFTS (7) ================= */
  ['jodhpur-leather-satchel', 'Jodhpur Leather Crossbody Satchel', 'leather-traditional', 'Leather Bags', 'arjun-meghwal', 3650, 'piece', 4, 26, 'Vegetable-Tanned Leather & Brass', '31cm × 24cm × 9cm', 'Hand-Stitched Leather', 'Full-grain saddle-stitched satchel finished with solid antique brass buckles and cotton lining.', { images: ['/images/products/leather/jodhpur-leather-satchel.jpg'], featured: true, trending: true, rating: 4.9, views: 840, color: 'Cognac Tan' }],
  ['leather-craft-tote', 'Vegetable-Tanned Leather Tote', 'leather-traditional', 'Leather Bags', 'arjun-meghwal', 4490, 'piece', 2, 18, 'Full-Grain Bark-Tanned Leather', '42cm × 32cm × 12cm', 'Hand-Stitched Leather', 'Supple everyday work tote sewn with heavy waxed cord and removable inner zip pouch.', { images: ['/images/products/leather/leather-craft-tote.jpg'], rating: 4.9, views: 610, color: 'Dark Saddle Espresso' }],
  ['kolhapuri-leather-sandals', 'Kolhapuri Leather Sandals', 'leather-traditional', 'Footwear', 'prakash-sutar', 1590, 'pair', 6, 48, 'Natural Tanned Leather', 'Sizes UK 5–10 (Assorted)', 'Hand-Stitched Leather', 'Classic open-toe hand-braided sandals padded cleanly for everyday warm-weather wear.', { images: ['/images/products/leather/kolhapuri-leather-sandals.jpg'], trending: true, rating: 4.8, views: 685, color: 'Honey Tan' }],
  ['rajasthani-mojari-juttis', 'Embroidered Leather Mojari Juttis', 'leather-traditional', 'Footwear', 'arjun-meghwal', 1890, 'pair', 5, 34, 'Soft Leather & Cotton Thread', 'Sizes UK 5–10 (Assorted)', 'Hand-Stitched Leather', 'Cushioned traditional juttis featuring discreet saddle-stitch arches and supple heel tabs.', { images: ['/images/products/leather/rajasthani-mojari-juttis.jpg'], rating: 4.8, views: 510, color: 'Chestnut & Gold' }],
  ['handcrafted-leather-journal', 'Handcrafted Leather Journal', 'leather-traditional', 'Journals', 'arjun-meghwal', 890, 'piece', 10, 68, 'Tanned Leather & Cotton Rag Paper', '18cm × 13cm (A5, 200 pages)', 'Hand-Bound', 'Wrap-tie travel notebook filled with thick acid-free deckle-edge handmade sheets.', { images: ['/images/products/leather/handcrafted-leather-journal.jpg'], rating: 4.8, views: 560, color: 'Espresso Brown' }],
  ['slim-leather-card-wallet', 'Hand-Stitched Slim Leather Wallet', 'leather-traditional', 'Wallets', 'arjun-meghwal', 740, 'piece', 12, 82, 'Full-Grain Vegetable Leather', '10.5cm × 7.5cm', 'Hand-Stitched Leather', 'Burnished minimalist card-and-cash wallet suited for retail counters and executive gifts.', { images: ['/images/products/leather/slim-leather-card-wallet.jpg'], rating: 4.7, views: 410, color: 'Caramel Saddle' }],
  ['tooled-leather-desk-mat', 'Traditional Tooled Leather Desk Pad', 'leather-traditional', 'Traditional Leather Craft', 'prakash-sutar', 2180, 'piece', 4, 16, 'Thick Natural Hide & Wax Finish', '65cm × 38cm', 'Hand-Stitched Leather', 'Subtly embossed artisan blotter mat finished smoothly along every perimeter stitch.', { images: ['/images/products/leather/tooled-leather-desk-mat.jpg'], rating: 4.8, views: 360, color: 'Aged Walnut Tan' }],

  /* ======================= 9. PAINTINGS & ART (9) ======================== */
  ['hand-painted-wall-art', 'Kutch Mirror Embroidery Wall Art', 'paintings-art', 'Folk Paintings', 'kiranben-rabari', 2100, 'piece', 2, 18, 'Cotton Fabric, Thread & Mirrors', '30cm × 30cm × 1.5cm', 'Hand-Embroidered', 'Circular wooden hoop uniting geometric rust, ochre, and indigo stitches around glass mirrors.', { images: ['/images/products/paintings/hand-painted-wall-art.jpg'], noBulk: true, featured: true, trending: true, rating: 4.9, views: 980, color: 'Rust, Ochre & Indigo' }],
  ['madhubani-folk-painting', 'Madhubani Folk Painting', 'paintings-art', 'Madhubani', 'kavita-jha', 3450, 'piece', 2, 16, 'Handmade Cotton Paper & Natural Ink', '38cm × 51cm (Unframed)', 'Hand-Painted', 'Original Mithila bamboo-nib artwork portraying flowering lotus vines and peacocks.', { images: ['/images/products/paintings/madhubani-folk-painting.jpg', '/images/products/paintings/madhubani-folk-painting-detail.jpg'], noBulk: true, featured: true, trending: true, famousCraft: true, rating: 4.9, views: 790, color: 'Vermilion, Black & Ochre' }],
  ['madhubani-tree-of-life', 'Mithila Tree of Life Panel', 'paintings-art', 'Madhubani', 'kavita-jha', 4850, 'piece', 1, 8, 'Archival Handmade Paper & Mineral Dye', '50cm × 66cm', 'Hand-Painted', 'Collector-scale vertical sacred tree illustration rich with delicate kachni line hatching.', { images: ['/images/products/paintings/madhubani-tree-of-life.jpg'], noBulk: true, rating: 5.0, views: 640, color: 'Indigo & Terracotta' }],
  ['warli-wall-art', 'Warli Wall Art', 'paintings-art', 'Warli', 'sunita-deshmukh', 1950, 'piece', 4, 28, 'Rice Paste Pigment on Terracotta Board', '40cm × 40cm', 'Hand-Painted', 'Crisp chalk-ivory harvest dance silhouettes composed symmetrically across warm clay board.', { images: ['/images/products/paintings/warli-wall-art.jpg'], trending: true, famousCraft: true, rating: 4.8, views: 610, color: 'Terracotta & Chalk White' }],
  ['pattachitra-painting', 'Pattachitra Painting', 'paintings-art', 'Pattachitra', 'subhadra-mohapatra', 4250, 'piece', 2, 12, 'Tamarind-Treated Cloth & Stone Colors', '60cm × 30cm', 'Hand-Painted', 'Traditional coastal scroll bordered with tiny floral garlands painted in natural pigments.', { images: ['/images/products/paintings/pattachitra-painting.jpg'], noBulk: true, featured: true, trending: true, famousCraft: true, rating: 4.9, views: 590, color: 'Crimson, Ochre & Black' }],
  ['gond-art-print', 'Gond Art Print', 'paintings-art', 'Gond Art', 'bhavesh-tekam', 1180, 'piece', 5, 46, '300 GSM Cotton Rag Archival Paper', '30cm × 42cm (A3)', 'Folk Print', 'Numbered gallery-quality print celebrating rhythmic woodland deer and dot-pattern trees.', { images: ['/images/products/paintings/gond-art-print.jpg'], trending: true, famousCraft: true, rating: 4.8, views: 515, color: 'Forest, Indigo & Saffron' }],
  ['gond-original-canvas', 'Gond Forest Original Acrylic Canvas', 'paintings-art', 'Canvas Art', 'bhavesh-tekam', 9800, 'piece', 1, 3, 'Stretched Cotton Canvas & Acrylic', '60cm × 76cm', 'Hand-Painted', 'Signed original studio canvas layered with fine crescent strokes and botanical motifs.', { images: ['/images/products/paintings/gond-original-canvas.jpg'], noBulk: true, featured: true, trending: true, famousCraft: true, rating: 5.0, views: 720, color: 'Deep Teal & Ochre' }],
  ['miniature-botanical-study', 'Rajasthani Miniature Botanical Art', 'paintings-art', 'Miniature Art', 'devendra-kumawat', 6400, 'piece', 1, 6, 'Burnished Wasli Paper & Mineral Pigment', '24cm × 32cm', 'Hand-Painted', 'Fine single-hair brushstroke floral study executed patiently on layered wasli paper.', { images: ['/images/products/paintings/miniature-botanical-study.jpg'], noBulk: true, rating: 4.9, views: 470, color: 'Muted Gold & Sage' }],
  ['kalamkari-wall-hanging-scroll', 'Kalamkari Narrative Canvas Panel', 'paintings-art', 'Canvas Art', 'mohan-rao', 3650, 'piece', 2, 14, 'Natural-Dyed Cotton Canvas', '45cm × 75cm', 'Hand-Painted', 'Hanging textile artwork hand-drawn using bamboo kalam pens and botanical washes.', { images: ['/images/products/paintings/kalamkari-wall-hanging-scroll.jpg'], noBulk: true, rating: 4.9, views: 540, color: 'Aged Ivory & Madder' }],

  /* ====================== 10. HOME & LIFESTYLE (10) ====================== */
  ['handwoven-table-runner', 'Handwoven Table Runner', 'home-lifestyle', 'Table Decor', 'meera-devi', 1280, 'piece', 6, 48, '100% Handloom Slub Cotton', '185cm × 34cm', 'Handwoven', 'Tactile woven dining runner accented cleanly with neat end fringes and earthy stripes.', { images: ['/images/products/home/handwoven-table-runner.jpg'], trending: true, rating: 4.8, views: 610, color: 'Ecru & Clay' }],
  ['cane-pendant-lamp', 'Cane Pendant Lamp', 'home-lifestyle', 'Lamps', 'rohit-ao', 2690, 'piece', 4, 24, 'Flame-Cured Mountain Cane', '44cm diameter × 34cm', 'Hand-Woven Cane', 'Open-weave tiered hanging lampshade throwing soft rhythmic patterns across dining rooms.', { images: ['/images/products/home/cane-pendant-lamp.jpg'], featured: true, trending: true, rating: 4.9, views: 760, color: 'Smoked Honey Cane' }],
  ['bamboo-dome-ceiling-lamp', 'Bamboo Dome Ceiling Lampshade', 'home-lifestyle', 'Lamps', 'bimala-das', 1940, 'piece', 5, 32, 'Seasoned Split Bamboo Strips', '38cm diameter × 26cm', 'Hand-Woven Cane', 'Lightweight sculptural dome lamp woven smoothly for cafes, foyers, and calm bedrooms.', { images: ['/images/products/home/bamboo-dome-ceiling-lamp.jpg'], rating: 4.8, views: 520, color: 'Warm Straw Amber' }],
  ['chikankari-cushion-set', 'Chikankari Cotton Cushion Pair', 'home-lifestyle', 'Cushions', 'naseem-bano', 1420, 'set', 6, 40, 'Soft Cotton & Shadow Embroidery', '45cm × 45cm (pair)', 'Hand-Embroidered', 'Understated ivory cushion covers showcasing delicate hand-stitched white-on-white petals.', { images: ['/images/products/home/chikankari-cushion-set.jpg'], rating: 4.8, views: 465, color: 'Ivory & Chalk' }],
  ['macrame-cotton-wall-hanging', 'Knotted Cotton Wall Tapestry', 'home-lifestyle', 'Wall Decor', 'sunita-deshmukh', 1340, 'piece', 6, 38, 'Unbleached Cotton Cord & Bamboo', '42cm × 78cm', 'Handwoven', 'Calm minimalist textile hanging suspended neatly from a smooth seasoned bamboo dowel.', { images: ['/images/products/home/macrame-cotton-wall-hanging.jpg'], rating: 4.7, views: 410, color: 'Natural Cream' }],
  ['wooden-marble-coaster-set', 'Sheesham & Brass Inlay Coasters', 'home-lifestyle', 'Table Decor', 'harish-gowda', 780, 'set', 10, 66, 'Sheesham Wood & Brass Wire', '10cm diameter (set of 6)', 'Hand-Carved', 'Weighted tabletop coasters fitted with thin inlaid brass rings to protect warm timber.', { images: ['/images/products/home/wooden-marble-coaster-set.jpg'], rating: 4.8, views: 440, color: 'Walnut & Gold' }],
  ['ceramic-condiment-tray-set', 'Ceramic Condiment Bowl Trio', 'home-lifestyle', 'Kitchenware', 'devendra-kumawat', 1120, 'set', 8, 46, 'Glazed Stoneware & Wood Tray', '26cm tray × 8cm bowls', 'Wheel-Thrown', 'Three pinched stoneware spice bowls nested cleanly inside a minimal carved wooden tray.', { images: ['/images/products/home/ceramic-condiment-tray-set.jpg'], rating: 4.8, views: 490, color: 'Ivory & Cobalt Rim' }],
  ['handloom-cotton-napkins', 'Handloom Striped Table Napkins', 'home-lifestyle', 'Kitchenware', 'meera-devi', 640, 'set', 10, 88, 'Pre-Washed Handloom Cotton', '42cm × 42cm (set of 6)', 'Handwoven', 'Absorbent linen-feel cotton napkins designed for restaurants and calm home dining.', { images: ['/images/products/home/handloom-cotton-napkins.jpg'], rating: 4.8, views: 385, color: 'Oat & Terracotta Stripe' }],
  ['seagrass-lidded-laundry-bin', 'Tall Woven Lid Storage Hamper', 'home-lifestyle', 'Storage', 'bimala-das', 2540, 'piece', 4, 0, 'Bamboo & Braided Sabai Grass', '40cm diameter × 52cm', 'Hand-Woven Cane', 'Breathable freestanding bedroom hamper woven cleanly for throws and everyday linens.', { images: ['/images/products/home/seagrass-lidded-laundry-bin.jpg'], rating: 4.8, views: 495, color: 'Natural Two-Tone' }],
  ['terracotta-diffuser-lantern', 'Perforated Terracotta Tea Lantern', 'home-lifestyle', 'Home Accessories', 'rameshwar-prajapati', 580, 'piece', 10, 74, 'Kiln-Fired Terracotta Clay', '15cm × 12cm', 'Wheel-Thrown', 'Hand-carved lattice clay lantern casting warm evening light across balconies and patios.', { images: ['/images/products/home/terracotta-diffuser-lantern.jpg'], rating: 4.7, views: 420, color: 'Raw Terracotta' }],

  /* ======================= 11. GIFTS & FESTIVE (8) ======================= */
  ['artisan-housewarming-gift-hamper', 'Artisan Festive Trio Gift Box', 'gifts-festive', 'Gift Sets', 'lakshmi-nair', 3250, 'box', 5, 36, 'Brass, Terracotta & Kasavu Cotton', '36cm × 28cm × 12cm', 'Mixed Artisan Craft', 'Curated celebration set uniting a handloom ivory-gold textile, clay pitcher, and brass diya.', { images: ['/images/products/gifts/artisan-housewarming-gift-hamper.jpg'], featured: true, trending: true, rating: 4.9, views: 960, color: 'Ivory, Terracotta & Gold' }],
  ['embroidered-festive-toran', 'Embroidered Festive Toran', 'gifts-festive', 'Torans', 'kiranben-rabari', 960, 'piece', 8, 52, 'Cotton, Glass Mirrors & Tassels', '105cm doorway length', 'Hand-Embroidered', 'Traditional doorway garland accented with crisp mirror embroidery and tiny brass bells.', { images: ['/images/products/gifts/embroidered-festive-toran.jpg'], rating: 4.8, views: 640, color: 'Marigold, Rust & Gold' }],
  ['diwali-terracotta-diya-box', 'Festive Clay Diya Gift Box (12)', 'gifts-festive', 'Diyas', 'ananya-saha', 560, 'box', 12, 110, 'Natural Terracotta & Gift Sleeve', '24cm × 18cm box', 'Hand-Painted', 'Twelve matte hand-dotted clay oil lamps cushioned neatly inside a recyclable kraft box.', { images: ['/images/products/gifts/diwali-terracotta-diya-box.jpg'], rating: 4.9, views: 720, color: 'Clay, Ivory & Saffron' }],
  ['brass-pooja-thali-gift-set', 'Forged Brass 5-Piece Pooja Set', 'gifts-festive', 'Festive Decor', 'selvi-natarajan', 2380, 'set', 5, 28, 'Solid Forged Brass', '26cm thali diameter', 'Hammered Metal', 'Engraved ritual tray paired with matching bell, incense stand, diya, and kumkum bowls.', { images: ['/images/products/gifts/brass-pooja-thali-gift-set.jpg'], rating: 4.9, views: 590, color: 'Polished Temple Brass' }],
  ['wellness-ceramic-gift-box', 'Stoneware Tea & Candle Gift Set', 'gifts-festive', 'Gift Sets', 'devendra-kumawat', 1760, 'box', 10, 48, 'Stoneware Ceramic & Soy Wax', '28cm × 22cm × 10cm', 'Wheel-Thrown', 'Executive craft gift box pairing two glazed tumblers with a clay-poured soy candle.', { images: ['/images/products/gifts/wellness-ceramic-gift-box.jpg'], rating: 4.8, views: 520, color: 'Cobalt, Cream & Clay' }],
  ['madhubani-favor-bookmark-set', 'Madhubani Card & Coaster Favors', 'gifts-festive', 'Handmade Gifts', 'kavita-jha', 390, 'set', 20, 140, 'Cotton Rag Paper & Jute Coasters', '14cm × 14cm pouch', 'Hand-Painted', 'Eco-wrapped wedding and return favor set combining hand-painted art with braided jute.', { images: ['/images/products/gifts/madhubani-favor-bookmark-set.jpg'], rating: 4.7, views: 380, color: 'Natural & Vermilion' }],
  ['phulkari-festive-potli-pack', 'Phulkari Silk Potli Gift Pack', 'gifts-festive', 'Festival Crafts', 'harpreet-kaur', 1120, 'set', 10, 56, 'Silk-Blend & Beaded Drawstring', '21cm × 19cm (pack of 2)', 'Hand-Embroidered', 'Pair of richly stitched festive favor pouches trimmed with delicate braided handles.', { images: ['/images/products/gifts/phulkari-festive-potli-pack.jpg'], rating: 4.7, views: 410, color: 'Rani Pink & Gold' }],
  ['corporate-brass-desk-gift', 'Brass Diya & Journal Gift Hamper', 'gifts-festive', 'Handmade Gifts', 'arjun-meghwal', 1980, 'box', 10, 42, 'Brass, Tanned Leather & Kraft Box', '30cm × 24cm × 8cm', 'Mixed Artisan Craft', 'Thoughtful corporate gifting box pairing a leather travel journal with a solid brass diya.', { images: ['/images/products/gifts/corporate-brass-desk-gift.jpg'], rating: 4.8, views: 495, color: 'Espresso & Brass' }],

  /* ================== 12. TRADITIONAL / REGIONAL CRAFTS (8) ============== */
  ['chamba-rumal-framed-textile', 'Chamba Rumal Miniature Textile', 'traditional-regional', 'Regional Handicrafts', 'devika-thakur', 7450, 'piece', 1, 5, 'Unbleached Muslin & Silk Thread', '45cm × 45cm (Framed)', 'Hand-Embroidered', 'Reversible double-satin stitched narrative handkerchief preserving Himachal folk scenes.', { images: ['/images/products/regional/chamba-rumal-framed-textile.jpg'], noBulk: true, featured: true, rating: 5.0, views: 710, color: 'Ivory & Mineral Hues' }],
  ['bankura-terracotta-horse-pair', 'Bankura Terracotta Horse Pair', 'traditional-regional', 'Folk Crafts', 'ananya-saha', 1380, 'pair', 4, 28, 'Smoke-Fired Bengal Terracotta', '24cm height (pair)', 'Hand-Molded Clay', 'Iconic hollow-molded sculptural horses celebrating enduring rural West Bengal pottery.', { images: ['/images/products/regional/bankura-terracotta-horse-pair.jpg'], rating: 4.9, views: 615, color: 'Smoked Red Ochre' }],
  ['kullu-handwoven-wool-cap', 'Traditional Kullu Handwoven Cap', 'traditional-regional', 'Regional Handicrafts', 'devika-thakur', 640, 'piece', 10, 64, 'Natural Himalayan Wool Blend', 'Assorted sizes', 'Handwoven', 'Classic flat-top wool cap finished with crisp handloom geometric brim band.', { images: ['/images/products/regional/kullu-handwoven-wool-cap.jpg'], rating: 4.8, views: 440, color: 'Charcoal & Multi Band' }],
  ['bastar-tribal-wall-mask', 'Bastar Carved Tribal Wall Mask', 'traditional-regional', 'Tribal Crafts', 'bhavesh-tekam', 2240, 'piece', 3, 0, 'Seasoned Forest Wood & Earth Paint', '32cm × 16cm', 'Hand-Carved', 'Expressive folk wall carving tinted with lampblack, chalk clay, and warm red ochre.', { images: ['/images/products/regional/bastar-tribal-wall-mask.jpg'], noBulk: true, rating: 4.8, views: 490, color: 'Charcoal & Ochre' }],
  ['naga-bamboo-rice-beer-mug', 'Smoked Bamboo Utility Mug Pair', 'traditional-regional', 'Traditional Utility Crafts', 'rohit-ao', 760, 'set', 10, 52, 'Seasoned Naga Bamboo Culm', '14cm height (pair)', 'Hand-Carved', 'Carved natural bamboo drinking vessels cured smoothly over hearth smoke.', { images: ['/images/products/regional/naga-bamboo-rice-beer-mug.jpg'], rating: 4.7, views: 370, color: 'Smoked Amber Bamboo' }],
  ['srikalahasti-painted-bookmark', 'Kalamkari Cultural Scroll Card', 'traditional-regional', 'Cultural Decor', 'mohan-rao', 520, 'set', 15, 78, 'Natural-Dyed Cotton & Teak Dowel', '12cm × 24cm (set of 2)', 'Hand-Painted', 'Miniature hanging folk textile scrolls depicting sacred lotus motifs.', { images: ['/images/products/regional/srikalahasti-painted-bookmark.jpg'], rating: 4.7, views: 345, color: 'Indigo & Rust' }],
  ['kolhapuri-brass-anklet-bells', 'Traditional Brass Ghungroo Decor', 'traditional-regional', 'Cultural Decor', 'prakash-sutar', 1120, 'piece', 6, 36, 'Cast Brass Bells & Braided Rope', '60cm hanging length', 'Cast Metal', 'Clustered harmonic brass bell strand hung softly in foyers and courtyard arches.', { images: ['/images/products/regional/kolhapuri-brass-anklet-bells.jpg'], rating: 4.8, views: 410, color: 'Aged Temple Brass' }],
  ['odisha-palm-leaf-wall-art', 'Talapatra Etched Palm-Leaf Panel', 'traditional-regional', 'Folk Crafts', 'subhadra-mohapatra', 2890, 'piece', 2, 11, 'Seasoned Palm Leaf & Lampblack', '42cm × 20cm', 'Hand-Etched', 'Fine stylus-engraved palm strips hinged cleanly together into a foldable folk mural.', { images: ['/images/products/regional/odisha-palm-leaf-wall-art.jpg'], noBulk: true, famousCraft: true, rating: 4.9, views: 530, color: 'Natural Parchment & Ink' }],

  /* ================== 13. REGIONAL HERITAGE EXPANSIONS (8) =============== */
  ['kashmiri-sozni-pashmina-shawl', 'Kashmiri Sozni Pashmina Shawl', 'handloom-textiles', 'Shawls', 'farooq-wani', 12400, 'piece', 1, 8, 'Pure Ladakhi Pashmina & Silk Thread', '2.05m × 1.0m', 'Hand-Embroidered', 'Heirloom Kashmiri wool shawl enriched with delicate hand-stitched sozni border patterns.', { images: ['/images/products/handloom/kashmiri-sozni-pashmina-shawl.jpg'], noBulk: true, featured: true, trending: true, famousCraft: true, state: 'Jammu & Kashmir', city: 'Srinagar', region: 'North India', rating: 5.0, views: 910, color: 'Crimson & Antique Gold' }],
  ['uttarakhand-aipan-folk-panel', 'Uttarakhand Aipan Folk Panel', 'paintings-art', 'Folk Paintings', 'devika-thakur', 1680, 'piece', 4, 24, 'Cotton Rag Board & Natural Pigments', '36cm × 46cm', 'Hand-Painted', 'Traditional Kumaoni ceremonial folk panel inspired by sacred temple threshold motifs.', { images: ['/images/products/paintings/uttarakhand-aipan-folk-panel.jpg'], noBulk: true, state: 'Uttarakhand', city: 'Almora', region: 'North India', rating: 4.8, views: 460, color: 'Ochre, Vermilion & Ivory' }],
  ['lucknow-zardozi-cushion-panel', 'Zardozi Embroidered Velvet Panel', 'embroidery-textile', 'Textile Decor', 'naseem-bano', 3150, 'piece', 3, 18, 'Silk Velvet & Metallic Zari Thread', '45cm × 45cm', 'Hand-Embroidered', 'Richly couched floral zardozi accent panel suited for heritage cushions and framed walls.', { images: ['/images/products/embroidery/lucknow-zardozi-cushion-panel.jpg'], trending: true, famousCraft: true, state: 'Uttar Pradesh', city: 'Lucknow', region: 'North India', rating: 4.9, views: 675, color: 'Gold, Rose & Ivory' }],
  ['ladakh-handwoven-wool-throw', 'Ladakhi Handwoven Wool Throw', 'handloom-textiles', 'Home Textiles', 'farooq-wani', 5250, 'piece', 2, 14, 'Hand-Spun Himalayan Wool', '210cm × 135cm', 'Handwoven', 'Warm striped mountain loom throw woven densely in natural cream, madder, and slate bands.', { images: ['/images/products/handloom/ladakh-handwoven-wool-throw.jpg'], state: 'Ladakh', city: 'Leh', region: 'North India', rating: 4.9, views: 540, color: 'Cream, Crimson & Slate' }],
  ['chanderi-silk-cotton-saree', 'Chanderi Silk-Cotton Saree', 'handloom-textiles', 'Handwoven Sarees', 'bhavesh-tekam', 4650, 'piece', 3, 22, 'Mulberry Silk Warp & Combed Cotton', '5.5m × 1.15m', 'Handwoven', 'Featherlight translucent Chanderi drape edged cleanly with radiant zari selvedge bands.', { images: ['/images/products/handloom/chanderi-silk-cotton-saree.jpg'], featured: true, trending: true, famousCraft: true, state: 'Madhya Pradesh', city: 'Chanderi', region: 'Central India', rating: 4.9, views: 840, color: 'Coral Red & Gold' }],
  ['maheshwari-handloom-dupatta', 'Maheshwari Handloom Dupatta', 'handloom-textiles', 'Dupattas', 'bhavesh-tekam', 1890, 'piece', 5, 36, 'Silk-Cotton Blend & Fine Zari', '2.4m × 0.92m', 'Handwoven', 'Reversible zari-bordered Maheshwari dupatta prized for its crisp drape and understated sheen.', { images: ['/images/products/handloom/maheshwari-handloom-dupatta.jpg'], famousCraft: true, state: 'Madhya Pradesh', city: 'Maheshwar', region: 'Central India', rating: 4.8, views: 580, color: 'Ivory & Muted Gold' }],
  ['bastar-bell-metal-oil-lamp', 'Bastar Bell Metal Oil Lamp', 'metal-crafts', 'Bell Metal', 'sukdev-karmakar', 2780, 'piece', 3, 18, 'Hand-Cast Bell Metal Alloy', '22cm height', 'Lost-Wax Casting', 'Sculptural bird-form Bastar ritual oil lamp cast singly using traditional earthen clay molds.', { images: ['/images/products/metal/bastar-bell-metal-oil-lamp.jpg'], featured: true, trending: true, famousCraft: true, state: 'Chhattisgarh', city: 'Bastar', region: 'Central India', rating: 4.9, views: 690, color: 'Antique Golden Bronze' }],
  ['bastar-carved-wooden-pillar-panel', 'Bastar Tribal Carved Wood Panel', 'wood-crafts', 'Decorative Carving', 'sukdev-karmakar', 4950, 'piece', 2, 9, 'Seasoned Sal Hardwood', '68cm × 16cm', 'Hand-Carved', 'Tall architectural wall relief carved with repeating Central Indian folk storytelling figures.', { images: ['/images/products/wood/bastar-carved-wooden-pillar-panel.jpg'], noBulk: true, famousCraft: true, state: 'Chhattisgarh', city: 'Jagdalpur', region: 'Central India', rating: 4.9, views: 520, color: 'Smoked Walnut Brown' }],
];

function buildProduct(tuple, index) {
  const [
    slug,
    name,
    categoryId,
    subcategory,
    artisanId,
    price,
    unit,
    moq,
    stock,
    material,
    dimensions,
    craftType,
    description,
    opts = {},
  ] = tuple;

  const cat = getCategoryById(categoryId);
  const artisan = ARTISAN_MAP[artisanId] || ARTISAN_MAP['meera-devi'];
  const seq = String(index + 1).padStart(3, '0');
  const id = `prod_${slug.replace(/-/g, '_')}_${seq}`;
  const images = Array.isArray(opts.images) ? opts.images.filter(Boolean) : [];
  const primaryImage = images[0] || null;
  const hasPhoto = images.length > 0;
  const bulkPricing = opts.noBulk ? [] : makeBulkTiers(price, moq);
  const isNew = index >= RAW_PRODUCTS.length - 12 || Boolean(opts.isNew);
  const trending = Boolean(opts.trending);
  const featured = Boolean(opts.featured);
  const rating = opts.rating ?? 4.7;
  const views = opts.views ?? (340 + (index % 7) * 45);
  const reviewCount = Math.max(11, Math.round(views / 18));

  const state = opts.state || artisan.state;
  const city = opts.city || String(artisan.location || '').split(',')[0].trim();
  const location = city && state ? `${city}, ${state}` : artisan.location;
  const region = opts.region || STATE_TO_REGION[state] || artisan.region;
  const famousCraft = Boolean(opts.famousCraft || opts.featured);

  return {
    id,
    slug,
    name,
    category: cat.name,
    categoryId: cat.id,
    categoryShort: cat.shortName,
    subcategory,
    homeCategory: cat.shortName,
    artisanId: artisan.id,
    artisanSlug: artisan.slug,
    artisan: artisan.name,
    artisanName: artisan.name,
    artisanCraft: artisan.craft,
    artisanVerified: Boolean(artisan.verified),
    location,
    city,
    state,
    region,
    famousCraft,
    description,
    material,
    materials: material,
    price,
    unit,
    unitLabel: unit,
    moq,
    stock,
    availableQuantity: stock,
    bulkPricing,
    hasPhoto,
    image: primaryImage,
    images,
    placeholderMeta: {
      categoryId: cat.id,
      subcategory,
      productName: name,
      state,
      angleLabels: ['Front View', 'Detail View', 'Material & Finish'],
    },
    tags: [cat.shortName, subcategory, craftType, state, region, 'Handmade'],
    craftType,
    handmade: true,
    featured,
    trending,
    rating,
    reviewCount,
    color: opts.color || 'Natural Earthy',
    dimensions,
    weight: opts.weight || (price > 3000 ? '820g' : '420g'),
    productionTime: price > 4500 ? '10–14 days' : '5–7 days',
    craftStory: `Individually crafted by ${artisan.name} in ${location}, showcasing regional ${subcategory.toLowerCase()} artistry using ${material.toLowerCase()}.`,
    status:
      stock <= 0
        ? 'Out of Stock'
        : stock <= Math.max(5, moq)
          ? 'Low Stock'
          : trending
            ? 'High Interest'
            : isNew
              ? 'New'
              : 'Published',
    views,
    dateOrder: RAW_PRODUCTS.length - index + 20,
    trendLabel: trending ? 'Trending' : isNew ? 'NEW' : null,
    trendValue: trending ? `+${14 + (index % 9)}% interest` : isNew ? 'Just listed' : '',
    isNew,
  };
}

/**
 * 122 completely unique Indian artisan products across 12 categories, 6 true Indian regions, and 25 artisans.
 * Every product owns its own explicit unique `images` array directly in `RAW_PRODUCTS`
 * — zero category-based reuse, zero index-based assignment, zero shared fallbacks.
 */
export const PRODUCTS = RAW_PRODUCTS.map(buildProduct);

export const FEATURED_PRODUCTS = PRODUCTS.filter((p) => p.featured);
export const TRENDING_PRODUCTS = PRODUCTS.filter((p) => p.trending);

export function getProductById(idOrSlug) {
  if (!idOrSlug) return null;
  return (
    PRODUCTS.find((p) => p.slug === idOrSlug || p.id === idOrSlug) || null
  );
}
