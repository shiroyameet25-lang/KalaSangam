/**
 * Deterministic, meaning-preserving multilingual fact extractor & catalog formatter.
 *
 * ZERO HALLUCINATION POLICY:
 * - Only populates fields explicitly mentioned in `rawTranscript`.
 * - Unknown fields strictly remain "" / null / [].
 * - Supports English, Gujarati (ગુજરાતી), Hindi (हिन्दी), and mixed speech.
 * - Never invents materials, origins, prices, eco-claims, or "premium" filler.
 * - Regeneration ONLY varies sentence phrasing using the SAME locked facts.
 */

export function detectTranscriptLanguage(text = '', fallback = 'en') {
  if (!text) return fallback;
  const hasGu = /[\u0A80-\u0AFF]/.test(text);
  const hasHi = /[\u0900-\u097F]/.test(text);
  const hasEn = /[a-zA-Z]{2,}/.test(text);
  if (hasGu && hasEn) return 'gu-en';
  if (hasHi && hasEn) return 'hi-en';
  if (hasGu) return 'gu';
  if (hasHi) return 'hi';
  if (hasEn) return 'en';
  return fallback;
}

const LANGUAGE_DISPLAY = {
  gu: 'Gujarati',
  hi: 'Hindi',
  en: 'English',
  'gu-en': 'Gujarati + English (mixed)',
  'hi-en': 'Hindi + English (mixed)',
  mr: 'Marathi',
  bn: 'Bengali',
  ta: 'Tamil',
  te: 'Telugu',
  kn: 'Kannada',
  ml: 'Malayalam',
  pa: 'Punjabi',
};

export function formatLanguageLabel(code) {
  return LANGUAGE_DISPLAY[code] || code || 'Unknown';
}

const WORD_NUMBERS = [
  ['twenty', 20],
  ['fifteen', 15],
  ['fourteen', 14],
  ['twelve', 12],
  ['ten', 10],
  ['nine', 9],
  ['eight', 8],
  ['seven', 7],
  ['six', 6],
  ['five', 5],
  ['four', 4],
  ['three', 3],
  ['two', 2],
  ['one', 1],
  ['एक', 1],
  ['दो', 2],
  ['तीन', 3],
  ['चार', 4],
  ['पांच', 5],
  ['पाँच', 5],
  ['छह', 6],
  ['सात', 7],
  ['आठ', 8],
  ['नौ', 9],
  ['दस', 10],
  ['એક', 1],
  ['બે', 2],
  ['ત્રણ', 3],
  ['ચાર', 4],
  ['પાંચ', 5],
  ['છ', 6],
  ['સાત', 7],
  ['આઠ', 8],
  ['નવ', 9],
  ['દસ', 10],
];

function normalizeDigits(raw = '') {
  // Convert Gujarati (૦-૯) & Devanagari (०-९) digits to ASCII 0-9
  return raw
    .replace(/[\u0AE6-\u0AEF]/g, (ch) => String(ch.charCodeAt(0) - 0x0ae6))
    .replace(/[\u0966-\u096F]/g, (ch) => String(ch.charCodeAt(0) - 0x0966));
}

function replaceNumberWords(str) {
  let out = str;
  for (const [word, num] of WORD_NUMBERS) {
    out = out.replace(new RegExp(`(^|[\\s,.;:])${word}(?=[\\s,.;:]|$)`, 'giu'), `$1${num}`);
  }
  return out;
}

const PRODUCT_TYPES = [
  { re: /saree|sari|સાડી|साड़ी/i, en: 'Saree', hi: 'साड़ी', cat: 'Handloom & Textiles', sub: 'Handwoven Sarees' },
  { re: /dupatta|દુપટ્ટો|દુપટ્ટા|दुपट्टा/i, en: 'Dupatta', hi: 'दुपट्टा', cat: 'Handloom & Textiles', sub: 'Dupattas' },
  { re: /stole|scarf|સ્ટોલ|स्टोल/i, en: 'Stole', hi: 'स्टोल', cat: 'Handloom & Textiles', sub: 'Stoles' },
  { re: /shawl|શાલ|शॉल/i, en: 'Shawl', hi: 'शॉल', cat: 'Handloom & Textiles', sub: 'Shawls' },
  { re: /vase|ફૂલદાની|ગુલદસ્તા|फूलदान/i, en: 'Vase', hi: 'फूलदान', cat: 'Pottery & Ceramics', sub: 'Vases' },
  { re: /pot|matka|મટકો|માટલું|घड़ा|मटका/i, en: 'Pot', hi: 'मटका', cat: 'Pottery & Ceramics', sub: 'Terracotta' },
  { re: /bowl|વાટકો|कटोरा/i, en: 'Bowl', hi: 'कटोरा', cat: 'Pottery & Ceramics', sub: 'Terracotta' },
  { re: /diya|lamp|દીવો|दीया|दीपक/i, en: 'Diya', hi: 'दीया', cat: 'Pottery & Ceramics', sub: 'Diyas' },
  { re: /basket|ટોપલી|टोकरी/i, en: 'Basket', hi: 'टोकरी', cat: 'Basketry & Natural Fiber', sub: 'Storage Baskets' },
  { re: /earring|jhumka|બુટ્ટી|ઝુમકા|झुमके|बाली/i, en: 'Earrings', hi: 'झुमके', cat: 'Jewelry & Accessories', sub: 'Earrings' },
  { re: /necklace|હાર|हार/i, en: 'Necklace', hi: 'हार', cat: 'Jewelry & Accessories', sub: 'Necklaces' },
  { re: /bangle|bracelet|cuff|બંગડી|કડું|चूड़ी|कंगन/i, en: 'Bracelet', hi: 'कंगन', cat: 'Jewelry & Accessories', sub: 'Bracelets' },
  { re: /cushion|pillow|તકિયો|કુશન|तकिया|कुशन/i, en: 'Cushion Cover', hi: 'कुशन कवर', cat: 'Embroidery & Textile Crafts', sub: 'Textile Decor' },
  { re: /tray|ટ્રે|ट्रे/i, en: 'Tray', hi: 'ट्रे', cat: 'Wood Crafts', sub: 'Servingware' },
  { re: /box|પેટી|ડબ્બો|डिब्बा|बॉक्स/i, en: 'Box', hi: 'बॉक्स', cat: 'Wood Crafts', sub: 'Wooden Boxes' },
  { re: /toy|રમકડું|खिलौना/i, en: 'Toy', hi: 'खिलौना', cat: 'Wood Crafts', sub: 'Toys' },
  { re: /painting|પેઇન્ટિંગ|पेंटिंग|चित्र/i, en: 'Painting', hi: 'पेंटिंग', cat: 'Paintings & Art', sub: 'Folk Paintings' },
  { re: /bag|tote|satchel|બેગ|થેલો|बैग|थैला/i, en: 'Bag', hi: 'बैग', cat: 'Leather & Traditional Crafts', sub: 'Leather Bags' },
  { re: /wallet|પર્સ|वॉलेट|बटुआ/i, en: 'Wallet', hi: 'वॉलेट', cat: 'Leather & Traditional Crafts', sub: 'Wallets' },
  { re: /journal|notebook|ડાયરી|डायरी|नोटबुक/i, en: 'Journal', hi: 'डायरी', cat: 'Leather & Traditional Crafts', sub: 'Journals' },
  { re: /sandal|mojari|jutti|ચપ્પલ|મોજડી|चप्पल|मोजरी/i, en: 'Sandals', hi: 'मोजरी', cat: 'Leather & Traditional Crafts', sub: 'Footwear' },
  { re: /figurine|statue|મૂર્તિ|मूर्ति/i, en: 'Figurine', hi: 'मूर्ति', cat: 'Metal Crafts', sub: 'Dhokra' },
  { re: /bottle|બોટલ|बोतल/i, en: 'Bottle', hi: 'बोतल', cat: 'Metal Crafts', sub: 'Copper Crafts' },
  { re: /runner|રનર|रनर/i, en: 'Table Runner', hi: 'टेबल रनर', cat: 'Home & Lifestyle', sub: 'Table Decor' },
  { re: /toran|તોરણ|तोरण/i, en: 'Toran', hi: 'तोरण', cat: 'Gifts & Festive', sub: 'Torans' },
];

const MATERIALS = [
  // Multi-word / specific phrases first so "Natural Clay" doesn't double-match plain "Clay"
  {
    re: /natural\s+clay|કુદરતી\s*માટી|कुदरती\s*मिट्टी|प्राकृतिक\s*मिट्टी/i,
    en: 'Natural Clay',
    hi: 'प्राकृतिक मिट्टी',
    group: 'clay',
  },
  { re: /terracotta|terra[-\s]?cotta|ટેરાકોટા|टेराकोटा/i, en: 'Terracotta', hi: 'टेराकोटा' },
  { re: /clay|માટી|मिट्टी|मृदा/i, en: 'Clay', hi: 'मिट्टी', group: 'clay' },
  { re: /cotton|કપાસ|કોટન|સુતર|સૂતર|रुई|कपास|कॉटन|सूती/i, en: 'Cotton', hi: 'कपास' },
  { re: /silk|રેશમ|રેશમી|સિલ્ક|सिल्क|रेशम|रेशमी/i, en: 'Silk', hi: 'रेशम' },
  { re: /bamboo|બાંબુ|બાંબૂ|વાંસ|बांस|बाँस|बांबू|बाँबू/i, en: 'Bamboo', hi: 'बांस' },
  { re: /cane|નેતર|बेंत|बेत/i, en: 'Cane', hi: 'बेंत' },
  { re: /jute|શણ|जूट|जुट/i, en: 'Jute', hi: 'जूट' },
  { re: /wool|woollen|woolen|ઊન|ઉન|ऊन|ऊनी/i, en: 'Wool', hi: 'ऊन' },
  { re: /ceramic|stoneware|porcelain|સિરામિક|सिरेमिक/i, en: 'Ceramic', hi: 'सिरेमिक' },
  { re: /walnut|અખરોટ|अखरोट/i, en: 'Walnut Wood', hi: 'अखरोट की लकड़ी', group: 'wood' },
  { re: /wood|wooden|timber|લાકડ|लकड़ी|लकड़/i, en: 'Wood', hi: 'लकड़ी', group: 'wood' },
  { re: /brass|પિત્તળ|पीतल/i, en: 'Brass', hi: 'पीतल' },
  { re: /copper|તાંબ|तांबा|तांबे|ताँबा/i, en: 'Copper', hi: 'तांबा' },
  { re: /silver|ચાંદી|चांदी|चाँदी/i, en: 'Silver', hi: 'चांदी' },
  { re: /leather|ચામડ|चमड़ा|चमड़े|लेदर/i, en: 'Leather', hi: 'चमड़ा' },
  { re: /bead|મણકા|मोती/i, en: 'Beads', hi: 'मोती' },
];

/**
 * Deterministic multilingual material extractor used for transcripts and edited descriptions.
 * Returns normalized English + Hindi arrays; returns empty arrays when no material is stated.
 */
export function extractMaterialsFromText(text = '') {
  const cleaned = String(text || '').trim();
  if (!cleaned) return { material: [], materialHi: [], formatted: '' };

  const matched = [];
  const seenGroups = new Set();
  const seenNames = new Set();

  for (const entry of MATERIALS) {
    if (!entry.re.test(cleaned)) continue;
    // Avoid emitting both "Natural Clay" and "Clay" (or "Walnut Wood" and "Wood")
    if (entry.group && seenGroups.has(entry.group)) continue;
    if (seenNames.has(entry.en)) continue;
    if (entry.group) seenGroups.add(entry.group);
    seenNames.add(entry.en);
    matched.push(entry);
  }

  const material = matched.map((m) => m.en);
  const materialHi = matched.map((m) => m.hi);
  return { material, materialHi, formatted: formatMaterialValue(material) };
}

/**
 * Formats an extracted material list into a clean catalog display string.
 * Joins clay/terracotta pairs with " / " (e.g. "Natural Clay / Terracotta")
 * and other multi-material lists with ", ".
 */
export function formatMaterialValue(material) {
  if (!material) return '';
  if (typeof material === 'string') return material.trim();
  if (!Array.isArray(material) || material.length === 0) return '';
  const cleaned = material.map((m) => String(m || '').trim()).filter(Boolean);
  if (cleaned.length === 0) return '';
  const hasClay = cleaned.some((m) => /clay/i.test(m));
  const hasTerracotta = cleaned.some((m) => /terracotta/i.test(m));
  if (cleaned.length === 2 && hasClay && hasTerracotta) {
    const clayItem = cleaned.find((m) => /clay/i.test(m));
    const tcItem = cleaned.find((m) => /terracotta/i.test(m));
    return `${clayItem} / ${tcItem}`;
  }
  return cleaned.join(', ');
}

const CRAFTS = [
  { re: /hand[-\s]?painted|હાથથી\s*રંગ|हाथ\s*से\s*पेंट|हस्त\s*चित्रित/i, en: 'Hand-painted', hi: 'हाथ से पेंट किया गया' },
  { re: /hand[-\s]?woven|handwoven|handloom|હાથથી\s*વણ|हाथ\s*से\s*बुन|हथकरघा/i, en: 'Handwoven', hi: 'हाथ से बुना हुआ' },
  { re: /hand[-\s]?carved|હાથથી\s*કોતર|हाथ\s*से\s*तराश|नक्काशी/i, en: 'Hand-carved', hi: 'हाथ से नक्काशी किया हुआ' },
  { re: /hand[-\s]?embroidered|embroid|ભરતકામ|कढ़ाई/i, en: 'Hand-embroidered', hi: 'हाथ से कढ़ाई किया हुआ' },
  { re: /block[-\s]?print|બ્લોક\s*પ્રિન્ટ|ब्लॉक\s*प्रिंट/i, en: 'Block-printed', hi: 'ब्लॉक प्रिंट' },
  { re: /mirror\s*work|આભલા|મिरर/i, en: 'Mirror work', hi: 'मिरर वर्क' },
  { re: /wheel[-\s]?thrown|ચાક\s*પર|चाक\s*पर/i, en: 'Wheel-thrown', hi: 'चाक पर निर्मित' },
  { re: /hand[-\s]?stitched|હાથથી\s*સીવ|हाथ\s*से\s*सिल/i, en: 'Hand-stitched', hi: 'हाथ से सिला हुआ' },
  { re: /dhokra|dokra|ઢોકરા|ढोकरा/i, en: 'Dhokra casting', hi: 'ढोकरा शिल्प' },
  { re: /made\s+by\s+hand|handmade|હાથથી\s*બનાવ|हाथ\s*से\s*बना/i, en: 'Handmade', hi: 'हाथ से निर्मित' },
];

const ORIGINS = [
  { re: /patan|પાટણ|पाटन/i, place: 'Patan', hi: 'पाटन', region: 'West India' },
  { re: /kutch|bhuj|કચ્છ|भुज/i, place: 'Kutch', hi: 'कच्छ', region: 'West India' },
  { re: /ahmedabad|અમદાવાદ|अहमदाबाद/i, place: 'Ahmedabad', hi: 'अहमदाबाद', region: 'West India' },
  { re: /gujarat|ગુજરાત|गुजरात/i, place: 'Gujarat', hi: 'गुजरात', region: 'West India' },
  { re: /jaipur|જયપુર|जयपुर/i, place: 'Jaipur', hi: 'जयपुर', region: 'West India' },
  { re: /jodhpur|જોધપુર|जोधपुर/i, place: 'Jodhpur', hi: 'जोधपुर', region: 'West India' },
  { re: /rajasthan|રાજસ્થાન|राजस्थान/i, place: 'Rajasthan', hi: 'राजस्थान', region: 'West India' },
  { re: /maharashtra|મહારાષ્ટ્ર|महाराष्ट्र/i, place: 'Maharashtra', hi: 'महाराष्ट्र', region: 'West India' },
  { re: /west\s+bengal|પશ્ચિમ\s*બંગાળ|पश्चिम\s*बंगाल/i, place: 'West Bengal', hi: 'पश्चिम बंगाल', region: 'East India' },
  { re: /odisha|orissa|ઓડિશા|ओडिशा/i, place: 'Odisha', hi: 'ओडिशा', region: 'East India' },
  { re: /bihar|madhubani|બિહાર|बिहार|मधुबनी/i, place: 'Bihar', hi: 'बिहार', region: 'East India' },
  { re: /assam|આસામ|असम/i, place: 'Assam', hi: 'असम', region: 'Northeast India' },
  { re: /nagaland|નાગાલેન્ડ|नागालैंड/i, place: 'Nagaland', hi: 'नागालैंड', region: 'Northeast India' },
  { re: /varanasi|banaras|વારાણસી|બનારસ|वाराणसी|बनारस/i, place: 'Varanasi', hi: 'वाराणसी', region: 'North India' },
  { re: /lucknow|લખનૌ|लखनऊ/i, place: 'Lucknow', hi: 'लखनऊ', region: 'North India' },
  { re: /kashmir|srinagar|કાશ્મીર|कश्मीर/i, place: 'Kashmir', hi: 'कश्मीर', region: 'North India' },
  { re: /punjab|પંજાબ|पंजाब/i, place: 'Punjab', hi: 'पंजाब', region: 'North India' },
  { re: /uttar\s+pradesh|ઉત્તર\s*પ્રદેશ|उत्तर\s*प्रदेश/i, place: 'Uttar Pradesh', hi: 'उत्तर प्रदेश', region: 'North India' },
  { re: /karnataka|mysore|mysuru|channapatna|કર્ણાટક|कर्नाटक/i, place: 'Karnataka', hi: 'कर्नाटक', region: 'South India' },
  { re: /kerala|કેરળ|केरल/i, place: 'Kerala', hi: 'केरल', region: 'South India' },
  { re: /tamil\s+nadu|તમિલનાડુ|तमिलनाडु/i, place: 'Tamil Nadu', hi: 'तमिलनाडु', region: 'South India' },
  { re: /telangana|તેલંગાણા|तेलंगाना/i, place: 'Telangana', hi: 'तेलंगाना', region: 'South India' },
  { re: /andhra\s+pradesh|આંધ્ર|आंध्र\s*प्रदेश/i, place: 'Andhra Pradesh', hi: 'आंध्र प्रदेश', region: 'South India' },
  { re: /bastar|chhattisgarh|છત્તીસગઢ|छत्तीसगढ़|बस्तर/i, place: 'Bastar, Chhattisgarh', hi: 'बस्तर, छत्तीसगढ़', region: 'Central India' },
  { re: /madhya\s+pradesh|chanderi|મધ્ય\s*પ્રદેશ|मध्य\s*प्रदेश/i, place: 'Madhya Pradesh', hi: 'मध्य प्रदेश', region: 'Central India' },
];

const COLORS = [
  { re: /\bred\b|લાલ|लाल/i, en: 'Red', hi: 'लाल' },
  { re: /\bblue\b|વાદળી|નીલ|नीला/i, en: 'Blue', hi: 'नीला' },
  { re: /\bindigo\b|ઇન્ડિગો|इंडिगो/i, en: 'Indigo', hi: 'इंडिगो' },
  { re: /\bwhite\b|સફેદ|सफेद/i, en: 'White', hi: 'सफेद' },
  { re: /\bblack\b|કાળો|કાળી|काला/i, en: 'Black', hi: 'काला' },
  { re: /\byellow\b|પીળો|પીળી|पीला/i, en: 'Yellow', hi: 'पीला' },
  { re: /\bgreen\b|લીલો|લીલી|हरा/i, en: 'Green', hi: 'हरा' },
  { re: /\bgold\b|સોનેરી|सुनहरा/i, en: 'Gold', hi: 'सुनहरा' },
  { re: /\bivory\b|ક્રીમ|क्रीम/i, en: 'Ivory', hi: 'आइवरी' },
  { re: /\bbrown\b|ભૂરો|भूरा/i, en: 'Brown', hi: 'भूरा' },
];

export function extractStructuredFacts(rawTranscript = '', langHint = 'en') {
  const cleaned = String(rawTranscript || '').trim();
  const normalized = replaceNumberWords(normalizeDigits(cleaned));
  const detectedLang = detectTranscriptLanguage(cleaned, langHint);

  const productMatch = PRODUCT_TYPES.find((p) => p.re.test(cleaned)) || null;
  const { material: uniqueMaterials, materialHi: uniqueMaterialsHi, formatted: formattedMaterial } =
    extractMaterialsFromText(cleaned);
  const craftMatch = CRAFTS.find((c) => c.re.test(cleaned)) || null;
  const originMatch = ORIGINS.find((o) => o.re.test(cleaned)) || null;
  const colorMatches = COLORS.filter((c) => c.re.test(cleaned));

  // Price extraction (explicit currency or "rupees / rs / ₹ / રૂપિયા / रुपये")
  let price = null;
  const priceMatch =
    normalized.match(/(?:₹|rs\.?|inr)\s*([\d,]+(?:\.\d+)?)/i) ||
    normalized.match(/([\d,]+(?:\.\d+)?)\s*(?:rupees?|rs\.?|inr|₹|રૂપિયા|રुपये|रुपये|रुपए)/i) ||
    normalized.match(/(?:price|cost|costs|કિંમત|कीमत|मूल्य)[^0-9]{0,18}([\d,]+(?:\.\d+)?)/i);
  if (priceMatch) {
    const val = Number(priceMatch[1].replace(/,/g, ''));
    if (Number.isFinite(val) && val > 0 && val < 10_000_000) price = val;
  }

  // Production time extraction ("7 days", "2 days", "7 દિવસ", "2 दिन", "two weeks")
  let productionTime = '';
  let productionTimeHi = '';
  const timeMatch = normalized.match(
    /(\d+)\s*(days?|weeks?|hours?|દિવસ|અઠવાડિયા|કલાક|दिन|सप्ताह|हफ़्ते|घंटे)/i
  );
  if (timeMatch) {
    const n = Number(timeMatch[1]);
    const unitRaw = timeMatch[2].toLowerCase();
    if (/week|અઠવાડિયા|सप्ताह|हफ़्ते/.test(unitRaw)) {
      productionTime = `${n} ${n === 1 ? 'week' : 'weeks'}`;
      productionTimeHi = `${n} सप्ताह`;
    } else if (/hour|કલાક|घंटे/.test(unitRaw)) {
      productionTime = `${n} ${n === 1 ? 'hour' : 'hours'}`;
      productionTimeHi = `${n} घंटे`;
    } else {
      productionTime = `${n} ${n === 1 ? 'day' : 'days'}`;
      productionTimeHi = `${n} दिन`;
    }
  }

  // MOQ extraction
  let minimumOrderQuantity = null;
  const moqMatch = normalized.match(/(?:moq|minimum\s+order(?:\s+quantity)?)\s*(?:is|of|:)?\s*(\d+)/i);
  if (moqMatch) {
    const v = Number(moqMatch[1]);
    if (v >= 1 && v <= 100000) minimumOrderQuantity = v;
  }

  // Stock extraction
  let stock = null;
  const stockMatch = normalized.match(/(?:stock|available|inventory)\s*(?:is|of|:)?\s*(\d+)/i);
  if (stockMatch) {
    const v = Number(stockMatch[1]);
    if (v >= 0 && v <= 1000000) stock = v;
  }

  // Dimensions (e.g., 24cm x 20cm, 5.5m)
  const dimMatch = normalized.match(/(\d+(?:\.\d+)?\s*(?:cm|mm|in|inch|inches|m|meter|meters)(?:\s*[x×]\s*\d+(?:\.\d+)?\s*(?:cm|mm|in|inch|inches|m))?)/i);
  const dimensions = dimMatch ? dimMatch[1].trim() : '';

  // Weight (e.g., 500g, 1.2kg)
  const wtMatch = normalized.match(/(\d+(?:\.\d+)?\s*(?:kg|g|grams?|kilograms?))\b/i);
  const weight = wtMatch ? wtMatch[1].trim() : '';

  // Safe factual product name (ONLY from extracted facts!)
  const nameParts = [];
  if (craftMatch && craftMatch.en !== 'Handmade') nameParts.push(craftMatch.en);
  if (uniqueMaterials.length > 0) nameParts.push(uniqueMaterials[0]);
  if (productMatch) nameParts.push(productMatch.en);
  const productName = nameParts.join(' ').trim();

  // Stated facts array (Section A)
  const descriptionFacts = [];
  if (productMatch) descriptionFacts.push(`Product: ${productMatch.en}`);
  if (craftMatch) descriptionFacts.push(`Craft: ${craftMatch.en}`);
  if (uniqueMaterials.length) descriptionFacts.push(`Material: ${formattedMaterial}`);
  if (colorMatches.length) descriptionFacts.push(`Color: ${colorMatches.map((c) => c.en).join(', ')}`);
  if (originMatch) descriptionFacts.push(`Origin: ${originMatch.place}`);
  if (productionTime) descriptionFacts.push(`Production time: ${productionTime}`);
  if (price !== null) descriptionFacts.push(`Price: ₹${price.toLocaleString('en-IN')}`);
  if (minimumOrderQuantity !== null) descriptionFacts.push(`MOQ: ${minimumOrderQuantity}`);
  if (stock !== null) descriptionFacts.push(`Stock: ${stock}`);
  if (dimensions) descriptionFacts.push(`Dimensions: ${dimensions}`);
  if (weight) descriptionFacts.push(`Weight: ${weight}`);

  return {
    productName,
    category: productMatch?.cat || '',
    subcategory: productMatch?.sub || '',
    material: uniqueMaterials,
    materialHi: uniqueMaterialsHi,
    craftTechnique: craftMatch?.en || '',
    craftTechniqueHi: craftMatch?.hi || '',
    productTypeEn: productMatch?.en || '',
    productTypeHi: productMatch?.hi || '',
    color: colorMatches.map((c) => c.en),
    colorHi: colorMatches.map((c) => c.hi),
    dimensions,
    weight,
    origin: originMatch?.place || '',
    originHi: originMatch?.hi || '',
    artisanRegion: originMatch?.region || '',
    productionTime,
    productionTimeHi,
    price,
    currency: 'INR',
    minimumOrderQuantity,
    stock,
    customization: '',
    careInstructions: '',
    descriptionFacts,
    rawTranscript: cleaned,
    sourceLanguage: detectedLang,
  };
}

/**
 * Generates concise English & Hindi descriptions STRICTLY from locked structured facts.
 * `variant` (0, 1, 2) only changes sentence order/wording — ZERO facts ever change.
 */
export function buildDescriptionsFromFacts(facts, variant = 0) {
  const safeVariant = Math.abs(Number(variant) || 0) % 3;
  const matEn = facts.material?.length ? formatMaterialValue(facts.material).toLowerCase() : '';
  const matHi = facts.materialHi?.length ? facts.materialHi.join(' और ') : '';
  const craftEn = facts.craftTechnique ? facts.craftTechnique.toLowerCase() : '';
  const craftHi = facts.craftTechniqueHi || '';
  const prodEn = facts.productTypeEn ? facts.productTypeEn.toLowerCase() : 'product';
  const prodHi = facts.productTypeHi || 'उत्पाद';
  const colorEn = facts.color?.length ? facts.color.join(' and ').toLowerCase() : '';
  const colorHi = facts.colorHi?.length ? facts.colorHi.join(' और ') : '';

  const enSentences = [];
  if (safeVariant === 0) {
    enSentences.push(
      `This is a ${[craftEn, matEn, prodEn].filter(Boolean).join(' ')}${facts.origin ? ` made in ${facts.origin}` : ''}.`
    );
  } else if (safeVariant === 1) {
    enSentences.push(
      `${facts.origin ? `Made in ${facts.origin}, this ` : 'This '}${[matEn, prodEn].filter(Boolean).join(' ')} is ${craftEn || 'artisan-made'}.`
    );
  } else {
    enSentences.push(
      `A ${[matEn, craftEn, prodEn].filter(Boolean).join(' ')}${facts.origin ? ` sourced from ${facts.origin}` : ''}.`
    );
  }
  if (colorEn) enSentences.push(`Color: ${colorEn}.`);
  if (facts.dimensions) enSentences.push(`Dimensions: ${facts.dimensions}.`);
  if (facts.weight) enSentences.push(`Weight: ${facts.weight}.`);
  if (facts.productionTime) enSentences.push(`Estimated making time: ${facts.productionTime}.`);
  if (facts.price !== null) enSentences.push(`Listed price: ₹${facts.price.toLocaleString('en-IN')}.`);
  if (facts.minimumOrderQuantity !== null) enSentences.push(`Minimum order quantity: ${facts.minimumOrderQuantity}.`);
  if (facts.stock !== null) enSentences.push(`Available stock: ${facts.stock}.`);

  const hiSentences = [];
  hiSentences.push(
    `यह ${[facts.originHi ? `${facts.originHi} में निर्मित` : '', craftHi, matHi, prodHi].filter(Boolean).join(' ')} है।`
  );
  if (colorHi) hiSentences.push(`रंग: ${colorHi}।`);
  if (facts.dimensions) hiSentences.push(`आकार: ${facts.dimensions}।`);
  if (facts.weight) hiSentences.push(`वज़न: ${facts.weight}।`);
  if (facts.productionTimeHi) hiSentences.push(`बनाने में अनुमानित समय: ${facts.productionTimeHi}।`);
  if (facts.price !== null) hiSentences.push(`कीमत: ₹${facts.price.toLocaleString('en-IN')}।`);
  if (facts.minimumOrderQuantity !== null) hiSentences.push(`न्यूनतम ऑर्डर मात्रा (MOQ): ${facts.minimumOrderQuantity}।`);
  if (facts.stock !== null) hiSentences.push(`उपलब्ध स्टॉक: ${facts.stock}।`);

  const enTitle = facts.productName || (facts.rawTranscript ? facts.rawTranscript.slice(0, 48) : 'Untitled Product');
  const hiTitle = [facts.craftTechniqueHi, facts.materialHi?.[0], facts.productTypeHi]
    .filter(Boolean)
    .join(' ') || enTitle;

  const enHighlights = [...facts.descriptionFacts];
  const hiHighlights = [
    facts.productTypeHi ? `उत्पाद: ${facts.productTypeHi}` : '',
    facts.craftTechniqueHi ? `शिल्प: ${facts.craftTechniqueHi}` : '',
    facts.materialHi?.length ? `सामग्री: ${facts.materialHi.join(', ')}` : '',
    facts.originHi ? `क्षेत्र: ${facts.originHi}` : '',
    facts.productionTimeHi ? `बनाने का समय: ${facts.productionTimeHi}` : '',
    facts.price !== null ? `कीमत: ₹${facts.price.toLocaleString('en-IN')}` : '',
  ].filter(Boolean);

  // Separate optional suggestions (Section C — never silently added to official listing!)
  const suggestions = [];
  if (!facts.dimensions) suggestions.push('Add product dimensions (e.g., 24cm × 20cm) so buyers know exact scale.');
  if (!facts.careInstructions) suggestions.push('Add care instructions (e.g., gentle dry cloth clean) if applicable.');
  if (!facts.minimumOrderQuantity) suggestions.push('Specify MOQ if you accept wholesale / B2B orders.');
  if (!facts.productionTime) suggestions.push('Share how many days it takes to make each piece.');
  if (!facts.price) suggestions.push('Confirm your selling price in INR.');

  const keywords = [
    facts.productName,
    facts.material[0] ? `${facts.material[0]} ${facts.productTypeEn || 'craft'}`.trim() : '',
    facts.craftTechnique,
    facts.origin,
  ].filter(Boolean);

  return {
    en: {
      title: enTitle,
      description: enSentences.join(' '),
      highlights: enHighlights,
    },
    hi: {
      title: hiTitle,
      description: hiSentences.join(' '),
      highlights: hiHighlights,
    },
    original: {
      title: enTitle,
      description: facts.rawTranscript,
      highlights: enHighlights,
    },
    keywords: Array.from(new Set(keywords)),
    suggestions,
  };
}
