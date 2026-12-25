import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import {
  checkSupabaseHealth,
  isSupabaseConfigured,
  requireAuth,
  supabasePublic,
} from './config/supabase.js';

const app = express();
const PORT = Number(process.env.PORT) || 5000;

const envOrigins = (process.env.FRONTEND_URL || '')
  .split(',')
  .map((item) => item.trim())
  .filter(Boolean);

const allowedOrigins = new Set([
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5174',
  ...envOrigins,
]);

const corsOptions = {
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) {
      callback(null, true);
      return;
    }
    const corsError = new Error(`Origin not allowed by CORS: ${origin}`);
    corsError.status = 403;
    corsError.code = 'CORS_NOT_ALLOWED';
    callback(corsError);
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  exposedHeaders: ['X-AI-Provider', 'X-Model-Id', 'X-Coverage-Ratio'],
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(express.json({ limit: '15mb' }));

const PRODUCT_SELECT = `
  id, slug, artisan_id, seller_user_id, category_id, subcategory_id,
  name, description, material, craft_technique, color, dimensions, weight,
  origin, city, state, region, price, currency, unit_label, moq, stock,
  customization_available, customization_notes, production_time, care_instructions,
  craft_story, tags, selling_channels, handmade, featured, trending, famous_craft,
  rating, review_count, views, status, is_catalog_sample, created_at, updated_at,
  artisan:artisan_profiles!products_artisan_id_fkey (
    id, slug, business_name, display_name, short_name, initials,
    craft_specialization, location, city, state, region, verified, rating,
    avatar_url, hero_image_url, accent_class
  ),
  category:categories!products_category_id_fkey (id, slug, name, short_name),
  subcategory:categories!products_subcategory_id_fkey (id, slug, name, short_name),
  product_images (id, image_url, storage_path, alt_text, angle_label, sort_order, is_primary, is_studio_processed),
  product_pricing (id, min_quantity, max_quantity, unit_price, tier_label, currency)
`;

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function ensurePublicDb(res) {
  if (!isSupabaseConfigured || !supabasePublic) {
    res.status(503).json({
      success: false,
      code: 'SUPABASE_NOT_CONFIGURED',
      message: 'Supabase connection is not configured.',
    });
    return false;
  }
  return true;
}

// Root backend info route
app.get('/', (_req, res) => {
  res.json({
    success: true,
    message: 'KalaSangam backend is running',
    service: 'KalaSangam API',
    status: 'online',
    supabaseConfigured: isSupabaseConfigured,
  });
});

// Health check with live Supabase connectivity check
app.get('/api/health', async (_req, res) => {
  try {
    const supabase = await checkSupabaseHealth();
    res.json({
      success: true,
      message: 'KalaSangam backend is running',
      supabase,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Health check failed.',
      supabase: { configured: isSupabaseConfigured, connected: false, error: err?.message },
    });
  }
});

/* ----------------------- Honest AI Service Gateway ------------------------ */

app.get('/api/ai/status', async (_req, res) => {
  const geminiConfigured = Boolean((process.env.GEMINI_API_KEY || '').trim());
  const aiServiceUrl = (process.env.AI_SERVICE_URL || '').trim().replace(/\/+$/, '');
  const removeBgConfigured = Boolean((process.env.REMOVE_BG_API_KEY || '').trim());

  let imageStudioOnline = false;
  let imageStudioStatus = aiServiceUrl ? 'offline' : 'unconfigured';
  let imageStudioModel = null;
  let imageStudioModelLoaded = false;
  let imageStudioMissingDependencies = [];
  let imageStudioError = null;
  if (aiServiceUrl) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 12000);
    try {
      const resp = await fetch(`${aiServiceUrl}/health`, { signal: ctrl.signal });
      const body = await resp.json().catch(() => null);
      if (body && typeof body === 'object') {
        imageStudioModel = body.model || null;
        imageStudioModelLoaded = Boolean(body.model_loaded);
        imageStudioMissingDependencies = Array.isArray(body.missing_dependencies)
          ? body.missing_dependencies
          : [];
        imageStudioStatus = body.status || (body.ok ? 'ready' : 'error');
        imageStudioError = body.error || null;
        imageStudioOnline = Boolean(resp.ok && body.ok && body.model_loaded);
      } else {
        imageStudioOnline = false;
        imageStudioStatus = 'error';
        imageStudioError = 'AI service returned an invalid health response.';
      }
    } catch {
      imageStudioOnline = false;
      imageStudioStatus = 'offline';
      imageStudioError = 'Python FastAPI BiRefNet service is not running or unreachable.';
    } finally {
      clearTimeout(timer);
    }
  }

  res.json({
    success: true,
    data: {
      geminiConfigured,
      geminiModel: geminiConfigured ? (process.env.GEMINI_MODEL || 'gemini-2.0-flash') : null,
      imageStudioServiceConfigured: Boolean(aiServiceUrl),
      imageStudioOnline,
      imageStudioStatus,
      imageStudioError,
      imageStudioModel,
      imageStudioModelLoaded,
      imageStudioMissingDependencies,
      imageStudioMissingConfig: aiServiceUrl ? null : 'AI_SERVICE_URL',
      removeBgConfigured,
    },
  });
});

app.post('/api/ai/catalog', async (req, res) => {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  const transcript = String(req.body?.transcript || '').trim();
  const sourceLanguage = String(req.body?.sourceLanguage || 'en').trim();

  if (!transcript) {
    res.status(400).json({
      success: false,
      code: 'TRANSCRIPT_REQUIRED',
      message: 'Raw transcript is required.',
    });
    return;
  }

  if (!apiKey) {
    res.status(503).json({
      success: false,
      code: 'AI_UNAVAILABLE',
      message: 'Gemini API key is not configured on the backend. Transcript preserved — use local fact extraction or configure GEMINI_API_KEY.',
    });
    return;
  }

  const model = (process.env.GEMINI_MODEL || 'gemini-2.0-flash').trim();
  const prompt = `You are a strict fact-preserving catalog extractor for Indian handmade crafts.
Read the artisan's raw transcript (${sourceLanguage}):
"""
${transcript}
"""

RULES:
- Extract ONLY facts explicitly stated in the transcript.
- Leave any unmentioned field as null (do NOT invent material, price, dimensions, weight, origin, craft technique, MOQ, stock, awards, or certifications).
- Normalize explicitly stated material terms from Gujarati, Hindi, or English into clean English values in "material":
  * બાંબુ / વાંસ / बांस / बाँस / bamboo → "Bamboo"
  * કુદરતી માટી / प्राकृतिक मिट्टी / natural clay → "Natural Clay"
  * ટેરાકોટા / टेराकोटा / terracotta → "Terracotta"
  * માટી / मिट्टी / clay → "Clay"
  * કપાસ / कपास / cotton → "Cotton"
  * લાકડું / लकड़ी / wood → "Wood"
  * ઊન / ऊन / wool → "Wool"
  * રેશમ / रेशम / silk → "Silk"
  * ચામડું / चमड़ा / leather → "Leather"
  * પિત્તળ / पीतल / brass → "Brass"
  * તાંબું / तांबा / copper → "Copper"
  * ચાંદી / चांदी / silver → "Silver"
  If no material is mentioned, set "material": null.
- English and Hindi descriptions MUST express the exact same facts.
- Return ONLY valid JSON matching this schema:
{
  "sourceLanguage": string,
  "rawTranscript": string,
  "productName": string | null,
  "category": string | null,
  "subcategory": string | null,
  "material": string[] | null,
  "craftTechnique": string | null,
  "color": string[] | null,
  "dimensions": string | null,
  "weight": string | null,
  "origin": string | null,
  "artisanRegion": string | null,
  "productionTime": string | null,
  "price": number | null,
  "currency": "INR",
  "MOQ": number | null,
  "stock": number | null,
  "customization": string | null,
  "careInstructions": string | null,
  "descriptionFacts": string[],
  "englishTitle": string | null,
  "englishDescription": string | null,
  "hindiTitle": string | null,
  "hindiDescription": string | null,
  "keywords": string[]
}`;

  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 18000);
    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.1,
            responseMimeType: 'application/json',
          },
        }),
        signal: ctrl.signal,
      }
    );
    clearTimeout(timer);

    if (!resp.ok) {
      res.status(502).json({
        success: false,
        code: 'AI_UPSTREAM_ERROR',
        message: 'Gemini API request failed. Your transcript is preserved.',
      });
      return;
    }

    const payload = await resp.json();
    const text = payload?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const parsed = JSON.parse(text);
    res.json({ success: true, provider: 'gemini', model, data: parsed });
  } catch (err) {
    res.status(503).json({
      success: false,
      code: 'AI_UNAVAILABLE',
      message: err?.name === 'AbortError'
        ? 'Gemini API timed out. Your transcript is preserved.'
        : 'Gemini API response could not be parsed. Your transcript is preserved.',
    });
  }
});

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

app.post(
  '/api/ai/image-studio/remove-background',
  express.raw({ type: 'multipart/form-data', limit: '20mb' }),
  async (req, res) => {
    const aiServiceUrl = (process.env.AI_SERVICE_URL || '').trim().replace(/\/+$/, '');
    if (!aiServiceUrl) {
      res.status(503).json({
        success: false,
        code: 'AI_SERVICE_UNAVAILABLE',
        message: 'AI service is not configured (set AI_SERVICE_URL on the backend).',
      });
      return;
    }

    const contentType = String(req.headers['content-type'] || '');
    if (!contentType.toLowerCase().includes('multipart/form-data')) {
      res.status(400).json({
        success: false,
        code: 'INVALID_UPLOAD',
        message: 'Image upload failed. Expected multipart/form-data with field "image".',
      });
      return;
    }

    if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
      res.status(400).json({
        success: false,
        code: 'EMPTY_UPLOAD',
        message: 'Image upload failed. No image data received.',
      });
      return;
    }

    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 210000);
      let resp;
      try {
        resp = await fetch(`${aiServiceUrl}/remove-background`, {
          method: 'POST',
          headers: { 'Content-Type': contentType },
          body: req.body,
          signal: ctrl.signal,
        });
      } finally {
        clearTimeout(timer);
      }

      if (!resp.ok) {
        const payload = await resp.json().catch(() => ({}));
        const detail = Array.isArray(payload?.detail)
          ? payload.detail.map((item) => item?.msg).filter(Boolean).join('; ')
          : typeof payload?.detail === 'string'
            ? payload.detail
            : null;
        const status = resp.status === 503 || resp.status === 500 ? 503 : resp.status;
        res.status(status).json({
          success: false,
          code: status === 503 ? 'AI_MODEL_UNAVAILABLE' : 'AI_SERVICE_ERROR',
          message: detail || 'Background removal request failed.',
        });
        return;
      }

      const respContentType = String(resp.headers.get('content-type') || '').toLowerCase();
      const pngBuffer = Buffer.from(await resp.arrayBuffer());
      const hasPngSignature =
        pngBuffer.length > 8 && pngBuffer.subarray(0, 8).equals(PNG_SIGNATURE);

      if (!respContentType.includes('image/png') || !hasPngSignature) {
        res.status(502).json({
          success: false,
          code: 'INVALID_IMAGE_RESPONSE',
          message: 'Invalid image response from AI background removal service.',
        });
        return;
      }

      res.setHeader('Content-Type', 'image/png');
      const providerHeader = resp.headers.get('x-ai-provider');
      const modelHeader = resp.headers.get('x-model-id');
      const coverageHeader = resp.headers.get('x-coverage-ratio');
      if (providerHeader) res.setHeader('X-AI-Provider', providerHeader);
      if (modelHeader) res.setHeader('X-Model-Id', modelHeader);
      if (coverageHeader) res.setHeader('X-Coverage-Ratio', coverageHeader);
      res.send(pngBuffer);
    } catch (err) {
      const timedOut = err?.name === 'AbortError';
      res.status(timedOut ? 504 : 503).json({
        success: false,
        code: timedOut ? 'AI_SERVICE_TIMEOUT' : 'AI_SERVICE_UNAVAILABLE',
        message: timedOut
          ? 'Background removal request timed out. The BiRefNet model may still be running; please retry.'
          : 'AI service is not running or unreachable on AI_SERVICE_URL.',
      });
    }
  }
);

app.post('/api/ai/image-studio/process', async (req, res) => {
  const aiServiceUrl = (process.env.AI_SERVICE_URL || '').trim().replace(/\/+$/, '');
  if (!aiServiceUrl) {
    res.status(503).json({
      success: false,
      code: 'AI_SERVICE_UNAVAILABLE',
      message: 'Python FastAPI BiRefNet/OpenCV service is not configured (set AI_SERVICE_URL).',
    });
    return;
  }

  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 180000);
    let resp;
    try {
      resp = await fetch(`${aiServiceUrl}/process`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req.body || {}),
        signal: ctrl.signal,
      });
    } finally {
      clearTimeout(timer);
    }
    const payload = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      const detail = Array.isArray(payload?.detail)
        ? payload.detail.map((item) => item?.msg).filter(Boolean).join('; ')
        : typeof payload?.detail === 'string'
          ? payload.detail
          : null;
      const status = resp.status === 503 || resp.status === 500 ? 503 : resp.status;
      res.status(status).json({
        success: false,
        code: status === 503 ? 'AI_MODEL_UNAVAILABLE' : 'AI_SERVICE_ERROR',
        message: detail || 'AI Image Studio could not process this image.',
      });
      return;
    }
    res.json({ success: true, data: payload });
  } catch (err) {
    const timedOut = err?.name === 'AbortError';
    res.status(timedOut ? 504 : 503).json({
      success: false,
      code: timedOut ? 'AI_SERVICE_TIMEOUT' : 'AI_SERVICE_UNAVAILABLE',
      message: timedOut
        ? 'AI Image Studio processing timed out. The model may still be loading; please retry.'
        : 'Python BiRefNet/OpenCV service is unreachable.',
    });
  }
});

/* -------------------------- Public Catalog Routes ------------------------- */

app.get('/api/categories', async (_req, res, next) => {
  if (!ensurePublicDb(res)) return;
  try {
    const { data, error } = await supabasePublic
      .from('categories')
      .select('id, slug, name, short_name, parent_id, description, icon, i18n_key, sort_order')
      .eq('is_active', true)
      .order('sort_order', { ascending: true });

    if (error) throw error;

    const topLevel = [];
    const byId = new Map();
    for (const row of data || []) {
      if (!row.parent_id) {
        const entry = { ...row, subcategories: [] };
        topLevel.push(entry);
        byId.set(row.id, entry);
      }
    }
    for (const row of data || []) {
      if (row.parent_id && byId.has(row.parent_id)) {
        byId.get(row.parent_id).subcategories.push(row);
      }
    }

    res.json({ success: true, data: topLevel });
  } catch (err) {
    next(err);
  }
});

app.get('/api/artisans', async (req, res, next) => {
  if (!ensurePublicDb(res)) return;
  try {
    let query = supabasePublic
      .from('public_artisan_profiles')
      .select('*')
      .order('verified', { ascending: false })
      .order('rating', { ascending: false });

    if (req.query.region && req.query.region !== 'All Regions') {
      query = query.eq('region', String(req.query.region));
    }
    if (req.query.state) {
      query = query.eq('state', String(req.query.state));
    }

    const { data, error } = await query;
    if (error) throw error;
    res.json({ success: true, data: data || [] });
  } catch (err) {
    next(err);
  }
});

app.get('/api/artisans/:slug', async (req, res, next) => {
  if (!ensurePublicDb(res)) return;
  try {
    const key = req.params.slug;
    const column = UUID_REGEX.test(key) ? 'id' : 'slug';
    const { data, error } = await supabasePublic
      .from('public_artisan_profiles')
      .select('*')
      .eq(column, key)
      .maybeSingle();

    if (error) throw error;
    if (!data) {
      res.status(404).json({ success: false, message: 'Artisan profile not found.' });
      return;
    }
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

app.get('/api/products', async (req, res, next) => {
  if (!ensurePublicDb(res)) return;
  try {
    let query = supabasePublic
      .from('products')
      .select(PRODUCT_SELECT)
      .in('status', ['published', 'low_stock', 'out_of_stock'])
      .order('created_at', { ascending: false })
      .order('id', { ascending: false });

    if (req.query.region && req.query.region !== 'All Regions') {
      query = query.eq('region', String(req.query.region));
    }
    if (req.query.state) {
      query = query.eq('state', String(req.query.state));
    }
    if (req.query.featured === 'true') {
      query = query.eq('featured', true);
    }
    if (req.query.trending === 'true') {
      query = query.eq('trending', true);
    }
    if (req.query.search) {
      const q = String(req.query.search).trim().replace(/[,%()]/g, ' ');
      if (q) {
        query = query.or(`name.ilike.%${q}%,description.ilike.%${q}%,material.ilike.%${q}%,state.ilike.%${q}%`);
      }
    }
    if (req.query.category) {
      const { data: cat } = await supabasePublic
        .from('categories')
        .select('id')
        .eq('slug', String(req.query.category))
        .maybeSingle();
      if (cat?.id) query = query.eq('category_id', cat.id);
    }

    const limit = Math.min(200, Math.max(1, Number(req.query.limit) || 150));
    const offset = Math.max(0, Number(req.query.offset) || 0);
    query = query.range(offset, offset + limit - 1);

    const { data, error } = await query;
    if (error) throw error;
    res.json({ success: true, data: data || [] });
  } catch (err) {
    next(err);
  }
});

app.get('/api/products/:key', async (req, res, next) => {
  if (!ensurePublicDb(res)) return;
  try {
    const key = req.params.key;
    const column = UUID_REGEX.test(key) ? 'id' : 'slug';
    const { data, error } = await supabasePublic
      .from('products')
      .select(PRODUCT_SELECT)
      .eq(column, key)
      .maybeSingle();

    if (error) throw error;
    if (!data) {
      res.status(404).json({ success: false, message: 'Product not found.' });
      return;
    }
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

/* ----------------------- Authenticated RLS API Routes --------------------- */

app.post('/api/products', requireAuth, async (req, res, next) => {
  try {
    const { data: artisan, error: artErr } = await req.supabase
      .from('artisan_profiles')
      .select('id, city, state, region, location')
      .eq('user_id', req.user.id)
      .maybeSingle();

    if (artErr) throw artErr;
    if (!artisan) {
      res.status(403).json({
        success: false,
        message: 'Only artisan accounts can publish products.',
      });
      return;
    }

    const body = req.body || {};
    const slugBase = String(body.slug || body.name || 'craft')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    const slug = `${slugBase}-${Date.now().toString(36)}`;

    const { data: product, error } = await req.supabase
      .from('products')
      .insert({
        slug,
        artisan_id: artisan.id,
        seller_user_id: req.user.id,
        category_id: body.category_id,
        subcategory_id: body.subcategory_id || null,
        name: String(body.name || '').trim(),
        description: body.description || '',
        material: body.material || '',
        craft_technique: body.craft_technique || 'Handmade',
        color: body.color || null,
        dimensions: body.dimensions || null,
        weight: body.weight || null,
        origin: body.origin || artisan.location || null,
        city: body.city || artisan.city || null,
        state: body.state || artisan.state || null,
        region: body.region || artisan.region || 'West India',
        price: Number(body.price) || 0,
        unit_label: body.unit_label || 'piece',
        moq: Math.max(1, Number(body.moq) || 1),
        stock: Math.max(0, Number(body.stock) || 1),
        production_time: body.production_time || '5–7 days',
        care_instructions: body.care_instructions || null,
        status: body.status || 'published',
        selling_channels: Array.isArray(body.selling_channels) ? body.selling_channels : ['online', 'direct'],
        is_catalog_sample: false,
      })
      .select('*')
      .single();

    if (error) throw error;
    res.status(201).json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
});

app.get('/api/me/profile', requireAuth, async (req, res, next) => {
  try {
    const { data, error } = await req.supabase
      .from('profiles')
      .select('*')
      .eq('id', req.user.id)
      .maybeSingle();
    if (error) throw error;
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

app.put('/api/me/profile', requireAuth, async (req, res, next) => {
  try {
    const allowed = [
      'full_name', 'short_name', 'initials', 'phone', 'whatsapp', 'bio',
      'avatar_url', 'location', 'city', 'state', 'address', 'country',
      'preferred_contact', 'craft_interests', 'followed_artisan_ids',
      'recently_viewed_ids', 'saved_addresses', 'preferences', 'buyer_type',
    ];
    const patch = {};
    for (const key of allowed) {
      if (Object.prototype.hasOwnProperty.call(req.body || {}, key)) {
        patch[key] = req.body[key];
      }
    }
    const { data, error } = await req.supabase
      .from('profiles')
      .update(patch)
      .eq('id', req.user.id)
      .select('*')
      .single();
    if (error) throw error;
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

app.get('/api/me/cart', requireAuth, async (req, res, next) => {
  try {
    const { data: cart, error: cErr } = await req.supabase
      .from('carts')
      .select('id, status')
      .eq('user_id', req.user.id)
      .maybeSingle();
    if (cErr) throw cErr;
    if (!cart) {
      res.json({ success: true, data: { items: [] } });
      return;
    }
    const { data: items, error } = await req.supabase
      .from('cart_items')
      .select('*, product:products(id, slug, name, price, moq, stock, unit_label)')
      .eq('cart_id', cart.id);
    if (error) throw error;
    res.json({ success: true, data: { cartId: cart.id, items: items || [] } });
  } catch (err) {
    next(err);
  }
});

app.get('/api/me/orders', requireAuth, async (req, res, next) => {
  try {
    const { data, error } = await req.supabase
      .from('orders')
      .select('*, order_items (*)')
      .order('created_at', { ascending: false });
    if (error) throw error;
    res.json({ success: true, data: data || [] });
  } catch (err) {
    next(err);
  }
});

app.post('/api/orders', requireAuth, async (req, res, next) => {
  try {
    const body = req.body || {};
    const { data, error } = await req.supabase.rpc('place_order', {
      p_items: body.items || [],
      p_shipping_address: body.shipping_address || {},
      p_buyer_name: body.buyer_name || req.user.email || 'KalaSangam Buyer',
      p_buyer_email: body.buyer_email || req.user.email || null,
      p_buyer_phone: body.buyer_phone || null,
      p_purchase_type: body.purchase_type || 'direct',
      p_offer_id: body.offer_id || null,
      p_source_mode: body.source_mode || 'cart',
      p_notes: body.notes || null,
    });
    if (error) {
      res.status(400).json({ success: false, message: error.message });
      return;
    }
    res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

app.get('/api/me/offers', requireAuth, async (req, res, next) => {
  try {
    const { data, error } = await req.supabase
      .from('offers')
      .select('*, offer_messages (*)')
      .order('updated_at', { ascending: false });
    if (error) throw error;
    res.json({ success: true, data: data || [] });
  } catch (err) {
    next(err);
  }
});

app.get('/api/me/notifications', requireAuth, async (req, res, next) => {
  try {
    const { data, error } = await req.supabase
      .from('notifications')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false })
      .limit(50);
    if (error) throw error;
    res.json({ success: true, data: data || [] });
  } catch (err) {
    next(err);
  }
});

app.get('/api/me/ai-catalogs', requireAuth, async (req, res, next) => {
  try {
    const { data, error } = await req.supabase
      .from('ai_catalogs')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });
    if (error) throw error;
    res.json({ success: true, data: data || [] });
  } catch (err) {
    next(err);
  }
});

app.post('/api/me/ai-catalogs', requireAuth, async (req, res, next) => {
  try {
    const body = req.body || {};
    const { data, error } = await req.supabase
      .from('ai_catalogs')
      .insert({
        user_id: req.user.id,
        product_id: body.product_id || null,
        source_language: body.source_language || 'en',
        raw_transcript: body.raw_transcript || null,
        extracted_facts: body.extracted_facts || {},
        generated_outputs: body.generated_outputs || {},
        english_title: body.english_title || null,
        english_description: body.english_description || null,
        hindi_title: body.hindi_title || null,
        hindi_description: body.hindi_description || null,
        keywords: Array.isArray(body.keywords) ? body.keywords : [],
        status: body.status || 'draft',
      })
      .select('*')
      .single();
    if (error) throw error;
    res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

app.get('/api/me/ai-pricing', requireAuth, async (req, res, next) => {
  try {
    const { data, error } = await req.supabase
      .from('ai_pricing')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });
    if (error) throw error;
    res.json({ success: true, data: data || [] });
  } catch (err) {
    next(err);
  }
});

app.post('/api/me/ai-pricing', requireAuth, async (req, res, next) => {
  try {
    const body = req.body || {};
    const { data, error } = await req.supabase
      .from('ai_pricing')
      .insert({
        user_id: req.user.id,
        product_id: body.product_id || null,
        product_name: body.product_name || null,
        material_cost: Number(body.material_cost) || 0,
        labour_cost: Number(body.labour_cost) || 0,
        packaging_cost: Number(body.packaging_cost) || 0,
        other_cost: Number(body.other_cost) || 0,
        total_cost: Number(body.total_cost) || 0,
        quantity: Math.max(1, Number(body.quantity) || 1),
        hours_spent: Number(body.hours_spent) || 0,
        quality_tier: body.quality_tier || null,
        complexity_tier: body.complexity_tier || null,
        recommended_price: body.recommended_price ?? null,
        range_min: body.range_min ?? null,
        range_max: body.range_max ?? null,
        market_avg: body.market_avg ?? null,
        selected_price: body.selected_price ?? null,
        analysis_payload: body.analysis_payload || {},
        status: body.status || 'saved',
      })
      .select('*')
      .single();
    if (error) throw error;
    res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

app.get('/api/me/image-studio-assets', requireAuth, async (req, res, next) => {
  try {
    const { data, error } = await req.supabase
      .from('image_studio_assets')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });
    if (error) throw error;
    res.json({ success: true, data: data || [] });
  } catch (err) {
    next(err);
  }
});

app.post('/api/me/image-studio-assets', requireAuth, async (req, res, next) => {
  try {
    const body = req.body || {};
    const { data, error } = await req.supabase
      .from('image_studio_assets')
      .insert({
        user_id: req.user.id,
        product_id: body.product_id || null,
        original_filename: body.original_filename || null,
        original_storage_path: body.original_storage_path || null,
        processed_storage_path: body.processed_storage_path || null,
        processed_url: body.processed_url || null,
        bucket_name: body.bucket_name || 'ai-processed-images',
        preset_id: body.preset_id || null,
        output_format: body.output_format || null,
        mime_type: body.mime_type || null,
        width: body.width ?? null,
        height: body.height ?? null,
        byte_length: body.byte_length ?? null,
        lighting_settings: body.lighting_settings || {},
        shadow_settings: body.shadow_settings || {},
        transform_settings: body.transform_settings || {},
        provider: body.provider || 'local-canvas',
      })
      .select('*')
      .single();
    if (error) throw error;
    res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

// 404 handler
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found.',
  });
});

// Safe error handler (never leaks stack traces or secrets)
app.use((err, _req, res, _next) => {
  if (err?.code === 'CORS_NOT_ALLOWED') {
    res.status(403).json({
      success: false,
      code: 'CORS_NOT_ALLOWED',
      message: 'Origin not allowed by CORS.',
    });
    return;
  }
  console.error('[Backend] Unhandled error:', err?.message);
  res.status(err?.status || 500).json({
    success: false,
    message: "We couldn't process that request right now. Please try again.",
  });
});

const server = app.listen(PORT, () => {
  console.log(`KalaSangam backend running at http://localhost:${PORT}`);
  console.log(`Supabase configured: ${isSupabaseConfigured ? 'YES' : 'NO'}`);
});

server.on('error', async (err) => {
  if (err?.code === 'EADDRINUSE') {
    console.error(
      `Port ${PORT} is already in use. Another KalaSangam backend instance may already be running. Stop the existing process or use the existing backend instance.`
    );

    // Probe the existing listener (never kill processes or switch ports).
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 2000);
      try {
        const resp = await fetch(`http://localhost:${PORT}/api/health`, {
          signal: ctrl.signal,
        });
        const body = await resp.json().catch(() => null);
        if (resp.ok && body?.success && body?.message?.includes('KalaSangam')) {
          console.log(
            `Confirmed existing KalaSangam backend is healthy at http://localhost:${PORT}/api/health. Reusing existing instance.`
          );
          process.exitCode = 0;
          return;
        }
      } finally {
        clearTimeout(timer);
      }
    } catch {
      // Port is occupied by an unresponsive or non-KalaSangam process.
    }

    process.exitCode = 1;
    return;
  }

  console.error('[Backend] Server startup error:', err?.message || err);
  process.exitCode = 1;
});

function shutdownGracefully() {
  server.close(() => {
    process.exit(0);
  });
  setTimeout(() => process.exit(0), 3000).unref();
}

process.on('SIGINT', shutdownGracefully);
process.on('SIGTERM', shutdownGracefully);
