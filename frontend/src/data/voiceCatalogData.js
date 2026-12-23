/**
 * Simulated Multilingual Voice-to-Professional English demo dataset.
 * Structured as a clean service boundary so real speech-to-text & AI translation
 * APIs can replace the local simulation without changing UI components.
 */

export const VOICE_LANGUAGES = [
  {
    id: 'gu',
    label: 'Gujarati',
    native: 'ગુજરાતી',
    optionLabel: 'ગુજરાતી — Gujarati',
    promptHeading: 'તમારા ઉત્પાદન વિશે જણાવો',
    promptSub: 'માઇક્રોફોન પર ટેપ કરો અને ગુજરાતીમાં તમારા ઉત્પાદન વિશે જણાવો.',
    listeningLabel: 'ગુજરાતીમાં સાંભળી રહ્યા છીએ...',
    capturedLabel: 'અવાજ સફળતાપૂર્વક રેકોર્ડ થયો',
  },
  {
    id: 'hi',
    label: 'Hindi',
    native: 'हिन्दी',
    optionLabel: 'हिन्दी — Hindi',
    promptHeading: 'अपने उत्पाद के बारे में बताएं',
    promptSub: 'माइक्रोफ़ोन पर टैप करें और हिंदी में अपने उत्पाद की जानकारी बोलें।',
    listeningLabel: 'हिंदी में सुन रहे हैं...',
    capturedLabel: 'आवाज़ सफलतापूर्वक रिकॉर्ड हुई',
  },
  {
    id: 'bn',
    label: 'Bengali',
    native: 'বাংলা',
    optionLabel: 'বাংলা — Bengali',
    promptHeading: 'আপনার পণ্য সম্পর্কে বলুন',
    promptSub: 'মাইক্রোফোনে ট্যাপ করুন এবং বাংলায় আপনার হস্তশিল্পের কথা বলুন।',
    listeningLabel: 'বাংলায় শুনছি...',
    capturedLabel: 'ভয়েস সফলভাবে রেকর্ড হয়েছে',
  },
  {
    id: 'mr',
    label: 'Marathi',
    native: 'मराठी',
    optionLabel: 'मराठी — Marathi',
    promptHeading: 'तुमच्या उत्पादनाबद्दल सांगा',
    promptSub: 'मायक्रोफोनवर टॅप करा आणि मराठीत तुमच्या हस्तकलेचे वर्णन करा.',
    listeningLabel: 'मराठीत ऐकत आहोत...',
    capturedLabel: 'आवाज यशस्वीरीत्या रेकॉर्ड झाला',
  },
  {
    id: 'ta',
    label: 'Tamil',
    native: 'தமிழ்',
    optionLabel: 'தமிழ் — Tamil',
    promptHeading: 'உங்கள் தயாரிப்பு பற்றி பேசுங்கள்',
    promptSub: 'மைக்ரோஃபோனைத் தட்டி தமிழில் உங்கள் கைவினைப் பொருளை விவரிக்கவும்.',
    listeningLabel: 'தமிழில் கேட்கிறோம்...',
    capturedLabel: 'குரல் வெற்றிகரமாக பதிவு செய்யப்பட்டது',
  },
  {
    id: 'te',
    label: 'Telugu',
    native: 'తెలుగు',
    optionLabel: 'తెలుగు — Telugu',
    promptHeading: 'మీ ఉత్పత్తి గురించి చెప్పండి',
    promptSub: 'మైక్రోఫోన్‌పై నొక్కి తెలుగులో మీ హస్తకళను వివరించండి.',
    listeningLabel: 'తెలుగులో వింటున్నాము...',
    capturedLabel: 'వాయిస్ విజయవంతంగా రికార్డ్ అయింది',
  },
  {
    id: 'kn',
    label: 'Kannada',
    native: 'ಕನ್ನಡ',
    optionLabel: 'ಕನ್ನಡ — Kannada',
    promptHeading: 'ನಿಮ್ಮ ಉತ್ಪನ್ನದ ಬಗ್ಗೆ ತಿಳಿಸಿ',
    promptSub: 'ಮೈಕ್ರೋಫೋನ್ ಟ್ಯಾಪ್ ಮಾಡಿ ಕನ್ನಡದಲ್ಲಿ ನಿಮ್ಮ ಕರಕುಶಲ ವಸ್ತುವನ್ನು ವಿವರಿಸಿ.',
    listeningLabel: 'ಕನ್ನಡದಲ್ಲಿ ಕೇಳುತ್ತಿದ್ದೇವೆ...',
    capturedLabel: 'ಧ್ವನಿ ಯಶಸ್ವಿಯಾಗಿ ದಾಖಲಾಗಿದೆ',
  },
  {
    id: 'ml',
    label: 'Malayalam',
    native: 'മലയാളം',
    optionLabel: 'മലയാളം — Malayalam',
    promptHeading: 'നിങ്ങളുടെ ഉൽപ്പന്നത്തെക്കുറിച്ച് പറയൂ',
    promptSub: 'മൈക്രോഫോൺ ടാപ്പ് ചെയ്ത് മലയാളത്തിൽ നിങ്ങളുടെ കരകൗശലം വിവരിക്കുക.',
    listeningLabel: 'മലയാളത്തിൽ കേൾക്കുന്നു...',
    capturedLabel: 'ശബ്ദം വിജയകരമായി രേഖപ്പെടുത്തി',
  },
  {
    id: 'en',
    label: 'English',
    native: 'English',
    optionLabel: 'English',
    promptHeading: 'Speak about your product',
    promptSub: 'Tap the microphone and describe your craft naturally in English.',
    listeningLabel: 'Listening in English...',
    capturedLabel: 'Voice captured successfully',
  },
  {
    id: 'pa',
    label: 'Punjabi',
    native: 'ਪੰਜਾਬੀ',
    optionLabel: 'ਪੰਜਾਬੀ — Punjabi',
    promptHeading: 'ਆਪਣੇ ਉਤਪਾਦ ਬਾਰੇ ਦੱਸੋ',
    promptSub: 'ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਤੇ ਟੈਪ ਕਰੋ ਅਤੇ ਪੰਜਾਬੀ ਵਿੱਚ ਆਪਣੀ ਹੱਥਕਲਾ ਬਾਰੇ ਬੋਲੋ।',
    listeningLabel: 'ਪੰਜਾਬੀ ਵਿੱਚ ਸੁਣ ਰਹੇ ਹਾਂ...',
    capturedLabel: 'ਆਵਾਜ਼ ਸਫ਼ਲਤਾਪੂਰਵਕ ਰਿਕਾਰਡ ਹੋਈ',
  },
  {
    id: 'or',
    label: 'Odia',
    native: 'ଓଡ଼ିଆ',
    optionLabel: 'ଓଡ଼ିଆ — Odia',
    promptHeading: 'ଆପଣଙ୍କ ଉତ୍ପାଦ ବିଷୟରେ କୁହନ୍ତୁ',
    promptSub: 'ମାଇକ୍ରୋଫୋନରେ ଟ୍ୟାପ୍ କରି ଓଡ଼ିଆରେ ଆପଣଙ୍କ ହସ୍ତଶିଳ୍ପ ବିଷୟରେ କୁହନ୍ତୁ।',
    listeningLabel: 'ଓଡ଼ିଆରେ ଶୁଣୁଛୁ...',
    capturedLabel: 'ଭଏସ୍ ସଫଳତାର ସହିତ ରେକର୍ଡ ହୋଇଛି',
  },
  {
    id: 'as',
    label: 'Assamese',
    native: 'অসমীয়া',
    optionLabel: 'অসমীয়া — Assamese',
    promptHeading: 'আপোনাৰ সামগ্ৰীৰ বিষয়ে কওক',
    promptSub: 'মাইক্ৰোফোনত টেপ কৰি অসমীয়াত আপোনাৰ হস্তশিল্পৰ বিৱৰণ দিয়ক।',
    listeningLabel: 'অসমীয়াত শুনি আছো...',
    capturedLabel: 'কণ্ঠস্বৰ সফলতাৰে ৰেকৰ্ড হ’ল',
  },
];

export const AI_TRANSLATION_STEPS = [
  'Understanding your language',
  'Identifying product details',
  'Translating to English',
  'Creating professional product copy',
  'Optimizing for marketplace listing',
];

export const VOICE_DEMO_OUTPUTS = {
  gu: [
    {
      original:
        'આ હાથથી બનાવેલી કચ્છી કઢાઈની બેગ છે. આમાં કપાસનું કાપડ વાપરવામાં આવ્યું છે અને તેના પર હાથથી સુંદર કઢાઈ કરવામાં આવી છે.',
      title: 'Handcrafted Kutch Embroidered Cotton Bag',
      description:
        "A beautifully handcrafted cotton bag featuring traditional Kutch embroidery created by skilled artisans. Each piece combines vibrant textile craftsmanship with intricate hand-stitched detailing, making it a distinctive expression of India's rich craft heritage.",
      highlights: [
        'Handcrafted by skilled artisans',
        'Traditional Kutch embroidery',
        'Premium cotton fabric',
        'Unique handmade detailing',
        'Inspired by Indian craft heritage',
      ],
      materials: 'Cotton · Embroidery Thread · Hand-stitched detailing',
      technique: 'Traditional Kutch Embroidery',
      category: 'Textiles',
      keywords: ['Kutch Embroidery', 'Handmade Bag', 'Cotton Craft', 'Artisan Accessory'],
      qualityScore: 92,
    },
    {
      original:
        'આ હાથથી બનાવેલી માટીની દીવાલ સજાવટની વસ્તુ છે. સ્થાનિક કારીગરોએ તેને કુદરતી માટીમાંથી હાથથી બનાવી છે.',
      title: 'Handcrafted Terracotta Wall Decor',
      description:
        'A beautifully handcrafted terracotta wall decoration made from natural clay by skilled local artisans. Its earthy character and traditional craftsmanship bring an authentic touch of Indian heritage to contemporary interiors.',
      highlights: [
        'Shaped from natural local clay',
        'Handcrafted terracotta surface',
        'Warm earthy interior accent',
        'Made in small artisan batches',
        'Traditional Indian craft heritage',
      ],
      materials: 'Natural Terracotta Clay · Mineral Finish',
      technique: 'Hand-Molded Terracotta Craft',
      category: 'Home Decor',
      keywords: ['Terracotta Wall Decor', 'Natural Clay', 'Handmade Home Decor', 'Indian Craft'],
      qualityScore: 94,
    },
  ],
  hi: [
    {
      original:
        'यह हाथ से बनाया गया मिट्टी का सुंदर सजावटी फूलदान है। इसे प्राकृतिक मिट्टी से चाक पर तैयार किया गया है और ऊपर हल्की सफेद चित्रकारी है।',
      title: 'Hand-Painted Terracotta Decorative Vase',
      description:
        'A gracefully wheel-thrown terracotta vase crafted from natural clay and finished with delicate white hand-painted detailing. Its understated earthy presence complements both classic and modern living spaces.',
      highlights: [
        'Wheel-thrown by skilled potters',
        'Natural breathable terracotta clay',
        'Delicate hand-painted detailing',
        'Calm matte earthy finish',
        'Each vessel is individually shaped',
      ],
      materials: 'Natural Terracotta Clay · Matte Pigment',
      technique: 'Wheel-Thrown Pottery & Hand Painting',
      category: 'Pottery',
      keywords: ['Terracotta Vase', 'Hand-Painted Pottery', 'Clay Decor', 'Artisan Homeware'],
      qualityScore: 93,
    },
  ],
  bn: [
    {
      original:
        'এটি হাতে তাঁতে বোনা খাঁটি সুতির দোপাট্টা। নরম সুতো দিয়ে তৈরি বলে এটি সারাদিন পরার জন্য খুব আরামদায়ক।',
      title: 'Handloom Woven Soft Cotton Dupatta',
      description:
        'An airy, lightweight cotton dupatta woven patiently on a traditional handloom using soft natural yarns. Thoughtfully finished with neat edges, it brings relaxed comfort and timeless elegance to everyday dressing.',
      highlights: [
        'Woven on a traditional handloom',
        'Soft, breathable natural cotton',
        'Lightweight all-day drape',
        'Clean artisan edge finishing',
        'Made in small craft batches',
      ],
      materials: 'Natural Cotton Yarn',
      technique: 'Traditional Handloom Weaving',
      category: 'Textiles',
      keywords: ['Handloom Dupatta', 'Soft Cotton', 'Bengal Weave', 'Everyday Textile'],
      qualityScore: 91,
    },
  ],
  mr: [
    {
      original:
        'ही हाताने शिवलेली सुती उशीची कव्हर आहे. यावर साधे पण सुंदर पारंपरिक टाके घातले आहेत जे घराच्या सजावटीला छान दिसतात.',
      title: 'Hand-Embroidered Cotton Cushion Cover',
      description:
        'A tactile cotton cushion cover adorned with balanced traditional hand stitching. Crafted for durability and understated warmth, it introduces gentle artisan texture to sofas, beds, and quiet reading corners.',
      highlights: [
        'Neat hand-stitched embroidery',
        'Breathable woven cotton base',
        'Balanced geometric texture',
        'Durable everyday seam finishing',
        'Crafted by local women artisans',
      ],
      materials: 'Cotton Fabric · Embroidery Thread',
      technique: 'Traditional Hand Embroidery',
      category: 'Home Decor',
      keywords: ['Embroidered Cushion', 'Cotton Decor', 'Hand Stitched', 'Artisan Linen'],
      qualityScore: 92,
    },
  ],
  ta: [
    {
      original:
        'இது கைத்தறியில் நெய்யப்பட்ட மெல்லிய பருத்தி துப்பட்டா. தினசரி பயன்பாட்டிற்கு மிகவும் லேசாகவும் குளிர்ச்சியாகவும் இருக்கும்.',
      title: 'Lightweight Handloom Cotton Dupatta',
      description:
        'A breathable cotton dupatta carefully woven by hand on a wooden loom for effortless daily comfort. Its soft texture and fine weave reflect attentive craftsmanship suited for warm climates.',
      highlights: [
        'Handloom woven craftsmanship',
        'Breathable climate-friendly cotton',
        'Feather-light comfortable drape',
        'Clean woven border detailing',
        'Produced in small artisan runs',
      ],
      materials: 'Combed Cotton Yarn',
      technique: 'Handloom Weaving',
      category: 'Textiles',
      keywords: ['Handloom Cotton', 'Lightweight Dupatta', 'South Indian Weave', 'Handmade'],
      qualityScore: 92,
    },
  ],
  te: [
    {
      original:
        'ఈ కాటన్ దుపట్టాను చేతితో మగ్గంపై నేసాము. నాణ్యమైన నూలుతో చేసినందున చాలా మెత్తగా, సౌకర్యవంతంగా ఉంటుంది.',
      title: 'Handwoven Natural Cotton Loom Dupatta',
      description:
        'A softly textured cotton dupatta woven patiently on a traditional handloom using fine cotton yarn. Designed for easy movement and breathable elegance across everyday wear.',
      highlights: [
        'Traditional handloom weave',
        'Quality soft cotton yarn',
        'Comfortable breathable feel',
        'Hand-finished loom borders',
        'Individually crafted piece',
      ],
      materials: 'Natural Cotton Yarn',
      technique: 'Pit-Loom Handweaving',
      category: 'Textiles',
      keywords: ['Handwoven Dupatta', 'Natural Cotton', 'Artisan Weave', 'Handloom'],
      qualityScore: 91,
    },
  ],
  kn: [
    {
      original:
        'ಇದು ನೈಸರ್ಗಿಕ ಮರದಿಂದ ಕೈಯಲ್ಲಿ ಕೆತ್ತಿದ ಸಣ್ಣ ಅಲಂಕಾರಿಕ ಪೆಟ್ಟಿಗೆ. ಆಭರಣಗಳು ಮತ್ತು ನೆನಪಿನ ವಸ್ತುಗಳನ್ನು ಇಡಲು ಉಪಯುಕ್ತವಾಗಿದೆ.',
      title: 'Hand-Carved Wooden Keepsake Box',
      description:
        'A smoothly finished wooden keepsake box shaped and accented by hand to highlight the natural grain of seasoned timber. Ideal for storing jewellery, small heirlooms, or thoughtful gifts.',
      highlights: [
        'Hand-carved seasoned wood',
        'Natural warm grain polish',
        'Smooth rounded edges inside',
        'Compact heirloom storage box',
        'Crafted with steady hand tools',
      ],
      materials: 'Seasoned Hardwood · Natural Wax Polish',
      technique: 'Traditional Wood Carving & Turnery',
      category: 'Woodcraft',
      keywords: ['Wooden Keepsake Box', 'Hand Carved', 'Artisan Storage', 'Home Gift'],
      qualityScore: 92,
    },
  ],
  ml: [
    {
      original:
        'ഇത് പ്രകൃതിദത്ത മുളകൊണ്ട് കൈകൊണ്ട് നെയ്ത കൊട്ടയാണ്. വീട്ടിലെ സാധനങ്ങൾ ഭംഗിയായി സൂക്ഷിക്കാൻ വളരെ നല്ലതാണ്.',
      title: 'Handwoven Natural Bamboo Storage Basket',
      description:
        'A sturdy yet lightweight storage basket woven from evenly split natural bamboo strips. Thoughtfully braided at the rim for durability, it keeps everyday home essentials organized with organic warmth.',
      highlights: [
        'Split and woven by hand',
        'Lightweight natural bamboo fibre',
        'Reinforced braided top rim',
        'Versatile home organization piece',
        'Warm organic minimal texture',
      ],
      materials: 'Natural Seasoned Bamboo',
      technique: 'Hand-Woven Basketry',
      category: 'Bamboo Craft',
      keywords: ['Bamboo Basket', 'Handwoven Storage', 'Natural Fibre', 'Home Organizer'],
      qualityScore: 91,
    },
  ],
  pa: [
    {
      original:
        'ਇਹ ਹੱਥ ਨਾਲ ਕੱਢਿਆ ਹੋਇਆ ਸੁੰਦਰ ਸੂਤੀ ਦੁਪੱਟਾ ਹੈ। ਇਸ ਉੱਤੇ ਰੰਗੀਨ ਧਾਗਿਆਂ ਨਾਲ ਬਾਰੀਕ ਕਢਾਈ ਕੀਤੀ ਗਈ ਹੈ।',
      title: 'Hand-Embroidered Cotton Dupatta',
      description:
        'A lively cotton dupatta embellished with detailed hand embroidery in expressive thread tones. Crafted patiently on a breathable cotton base, it adds warmth and celebratory craft character to any wardrobe.',
      highlights: [
        'Intricate hand thread embroidery',
        'Breathable soft cotton base',
        'Carefully aligned motif work',
        'Rich artisan colour detailing',
        'Made in limited handmade sets',
      ],
      materials: 'Cotton Fabric · Coloured Embroidery Thread',
      technique: 'Traditional Hand Embroidery',
      category: 'Textiles',
      keywords: ['Embroidered Dupatta', 'Cotton Craft', 'Hand Threadwork', 'Artisan Textile'],
      qualityScore: 93,
    },
  ],
  or: [
    {
      original:
        'ଏହା ହାତରେ ତିଆରି ସୁନ୍ଦର ପିତଳର ସଜାବଟ ସାମଗ୍ରୀ। ପାରମ୍ପରିକ ପଦ୍ଧତିରେ ଏହାକୁ ସୂକ୍ଷ୍ମ ଭାବରେ ଗଢ଼ାଯାଇଛି।',
      title: 'Handcrafted Traditional Brass Decor Accent',
      description:
        'A refined decorative brass piece shaped through careful manual metalwork. Its mellow satin sheen and gentle surface texture bring quiet heritage warmth to shelves, consoles, and festive settings.',
      highlights: [
        'Hand-shaped brass construction',
        'Subtle satin artisanal sheen',
        'Durable heirloom decor piece',
        'Warm reflective table accent',
        'Rooted in traditional metalcraft',
      ],
      materials: 'Solid Brass Sheet · Natural Buffed Finish',
      technique: 'Traditional Hand Metalwork',
      category: 'Home Decor',
      keywords: ['Brass Decor', 'Handcrafted Metal', 'Artisan Accent', 'Indian Homeware'],
      qualityScore: 92,
    },
  ],
  as: [
    {
      original:
        'এইটো বাঁহেৰে হাতেৰে বোৱা খুব ধুনীয়া টোপোলা বা বাস্কেট। দৈনন্দিন ঘৰৰ সামগ্ৰী ৰাখিবলৈ বৰ সুবিধাজনক।',
      title: 'Handwoven Assam Cane & Bamboo Basket',
      description:
        'A practical storage basket interlaced carefully from seasoned bamboo and cane strips. Lightweight, breathable, and neatly finished along the rim, it brings understated craft utility into everyday interiors.',
      highlights: [
        'Hand-plaited bamboo and cane',
        'Strong yet remarkably lightweight',
        'Neat hand-bound top edge',
        'Practical everyday home utility',
        'Distinctive natural woven pattern',
      ],
      materials: 'Seasoned Bamboo & Natural Cane',
      technique: 'Traditional Hand-Woven Cane Craft',
      category: 'Bamboo Craft',
      keywords: ['Bamboo Basket', 'Cane Craft', 'Assam Weaving', 'Eco Storage'],
      qualityScore: 92,
    },
  ],
  en: [
    {
      original:
        'This is a handmade cotton tote bag with detailed hand embroidery stitched by artisans in our studio.',
      title: 'Handcrafted Embroidered Cotton Tote Bag',
      description:
        'A thoughtfully handcrafted cotton tote enriched with intricate hand-stitched embroidery. Designed for comfortable everyday carry, each bag blends practical durability with expressive artisan detailing.',
      highlights: [
        'Handcrafted by skilled studio artisans',
        'Intricate hand-stitched embroidery',
        'Durable woven cotton fabric',
        'Lightweight everyday carry design',
        'Unique piece-to-piece character',
      ],
      materials: 'Cotton Canvas · Embroidery Thread',
      technique: 'Traditional Hand Embroidery',
      category: 'Textiles',
      keywords: ['Cotton Tote Bag', 'Hand Embroidered', 'Artisan Bag', 'Handmade Accessory'],
      qualityScore: 93,
    },
  ],
};

export const DRAFT_LISTING_STORAGE_KEY = 'kalasangam_demo_draft_listing_v1';

export function getVoiceLanguage(id) {
  return VOICE_LANGUAGES.find((l) => l.id === id) || VOICE_LANGUAGES[0];
}

export function getVoiceDemoOutput(langId, variantIndex = 0) {
  const list = VOICE_DEMO_OUTPUTS[langId] || VOICE_DEMO_OUTPUTS.gu;
  return list[variantIndex % list.length];
}

export function saveDraftListing(listing) {
  try {
    window.localStorage.setItem(DRAFT_LISTING_STORAGE_KEY, JSON.stringify(listing));
  } catch {
    // ignore storage errors
  }
}

export function loadDraftListing() {
  try {
    const raw = window.localStorage.getItem(DRAFT_LISTING_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
