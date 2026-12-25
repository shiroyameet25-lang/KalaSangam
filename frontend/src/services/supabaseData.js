import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { resolveProductImage, resolveProductImages } from '../utils/productImages';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value) {
  return UUID_REGEX.test(String(value || ''));
}

export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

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

export async function mapDbProductToUi(row, index = 0) {
  if (!row) return null;
  const sortedImages = [...(Array.isArray(row.product_images) ? row.product_images : [])].sort(
    (a, b) => Number(b.is_primary) - Number(a.is_primary) || (a.sort_order ?? 0) - (b.sort_order ?? 0)
  );
  let imageRecords = await Promise.all(
    sortedImages.map(async (img) => ({
      ...img,
      url: await resolveProductImage({
        url: img.image_url,
        storagePath: img.storage_path,
      }),
    }))
  );
  if (!imageRecords.length) {
    const urls = await resolveProductImages(
      row.images ?? row.image_urls ?? row.image_url ?? row.image
    );
    imageRecords = urls.map((url) => ({ url, image_url: url }));
  }
  const images = imageRecords.map((img) => img.url).filter(Boolean);
  const primaryImage = images[0] || null;
  const tiers = [...(row.product_pricing || [])]
    .sort((a, b) => (a.min_quantity ?? 1) - (b.min_quantity ?? 1))
    .map((t) => ({
      id: t.id,
      minQuantity: Number(t.min_quantity),
      maxQuantity: t.max_quantity === null ? null : Number(t.max_quantity),
      price: Number(t.unit_price),
      label: t.tier_label || null,
    }));

  const stock = Number(row.stock) || 0;
  const moq = Math.max(1, Number(row.moq) || 1);
  const statusLabel =
    row.status === 'draft'
      ? 'Draft'
      : row.status === 'archived'
        ? 'Archived'
        : stock <= 0
          ? 'Out of Stock'
          : stock <= Math.max(5, moq)
            ? 'Low Stock'
            : row.trending
              ? 'High Interest'
              : 'Published';

  const artisan = row.artisan || null;
  const category = row.category || null;
  const subcategory = row.subcategory || null;

  const createdAtMs = row.created_at ? Date.parse(row.created_at) || 0 : 0;

  return {
    id: row.slug,
    dbId: row.id,
    slug: row.slug,
    name: row.name,
    category: category?.name || 'Traditional / Regional Crafts',
    categoryId: category?.slug || 'traditional-regional',
    categoryDbId: row.category_id,
    categoryShort: category?.short_name || category?.name || 'Regional',
    subcategory: subcategory?.name || '',
    subcategoryDbId: row.subcategory_id,
    homeCategory: category?.short_name || category?.name || 'Regional',
    artisanId: artisan?.slug || row.artisan_id || '',
    artisanDbId: row.artisan_id,
    artisanSlug: artisan?.slug || '',
    artisan: artisan?.display_name || artisan?.business_name || 'KalaSangam Artisan',
    artisanName: artisan?.display_name || artisan?.business_name || 'KalaSangam Artisan',
    artisanBusinessName: artisan?.business_name || '',
    artisanCraft: artisan?.craft_specialization || '',
    artisanVerified: Boolean(artisan?.verified),
    sellerUserId: row.seller_user_id || null,
    location: row.origin || artisan?.location || [row.city, row.state].filter(Boolean).join(', ') || 'India',
    city: row.city || artisan?.city || '',
    state: row.state || artisan?.state || '',
    region: row.region || artisan?.region || 'West India',
    famousCraft: Boolean(row.famous_craft),
    description: row.description || '',
    material: row.material || '',
    materials: row.material || '',
    price: Number(row.price) || 0,
    currency: row.currency || 'INR',
    unit: row.unit_label || 'piece',
    unitLabel: row.unit_label || 'piece',
    moq,
    stock,
    availableQuantity: stock,
    bulkPricing: tiers,
    hasPhoto: Boolean(primaryImage),
    image: primaryImage,
    images,
    gallery: images,
    imageRecords,
    placeholderMeta: {
      categoryId: category?.slug || 'traditional-regional',
      subcategory: subcategory?.name || '',
      productName: row.name,
      state: row.state || '',
      angleLabels: ['Front View', 'Detail View', 'Material & Finish'],
    },
    tags: Array.isArray(row.tags) ? row.tags : [],
    craftType: row.craft_technique || 'Handmade',
    craftTechnique: row.craft_technique || 'Handmade',
    handmade: Boolean(row.handmade),
    featured: Boolean(row.featured),
    trending: Boolean(row.trending),
    rating: Number(row.rating) || 4.7,
    reviewCount: Number(row.review_count) || 0,
    color: row.color || '',
    dimensions: row.dimensions || '',
    weight: row.weight || '',
    productionTime: row.production_time || '5–7 days',
    careInstructions: row.care_instructions || '',
    craftStory: row.craft_story || row.description || '',
    customizationAvailable: Boolean(row.customization_available),
    sellingChannels: Array.isArray(row.selling_channels) ? row.selling_channels : ['online', 'direct'],
    status: statusLabel,
    dbStatus: row.status,
    views: Number(row.views) || 0,
    dateOrder: createdAtMs || index + 1,
    createdAtMs,
    trendLabel: row.trending ? 'Trending' : null,
    trendValue: row.trending ? 'Popular right now' : '',
    isCatalogSample: Boolean(row.is_catalog_sample),
    createdAt: row.created_at,
  };
}

export function mapDbArtisanToUi(row) {
  if (!row) return null;
  return {
    id: row.slug,
    dbId: row.id,
    artisanId: row.slug,
    slug: row.slug,
    businessName: row.business_name,
    name: row.display_name,
    displayName: row.display_name,
    shortName: row.short_name || row.display_name?.split(' ')[0] || '',
    initials: row.initials || 'KS',
    craft: row.craft_specialization,
    craftSpecialization: row.craft_specialization,
    category: row.category || '',
    location: row.location || [row.city, row.state].filter(Boolean).join(', ') || 'India',
    city: row.city || '',
    state: row.state || '',
    region: row.region || 'West India',
    publicBio: row.public_bio || '',
    intro: row.public_bio || '',
    about: row.about || row.public_bio || '',
    story: row.craft_story || '',
    craftStory: row.craft_story || '',
    specialties: Array.isArray(row.specialties) ? row.specialties : [],
    sellingChannels: Array.isArray(row.selling_channels) ? row.selling_channels : ['b2b', 'online', 'direct'],
    yearsOfExperience: Number(row.years_of_experience) || 1,
    productionCapacity: row.production_capacity || '',
    minimumOrderQuantity: Number(row.minimum_order_quantity) || 1,
    bulkOrdersSupported: Boolean(row.bulk_orders_supported),
    customOrdersSupported: Boolean(row.custom_orders_supported),
    processingTime: row.processing_time || '5–10 business days',
    shippingScope: row.shipping_scope || 'Pan India',
    rating: Number(row.rating) || 4.8,
    verified: Boolean(row.verified),
    publicContactEnabled: Boolean(row.public_contact_enabled),
    avatar: row.avatar_url || null,
    avatarUrl: row.avatar_url || null,
    heroImage: row.hero_image_url || null,
    cover: row.hero_image_url || null,
    accent: row.accent_class || 'bg-[#1F3B34] text-[#FAF7F2]',
    isCatalogSample: Boolean(row.is_catalog_sample),
  };
}

function assertClient() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase client is not configured.');
  }
  return supabase;
}

/* ----------------------------- Catalog Queries ---------------------------- */

export async function fetchCategoriesFromDb() {
  const sb = assertClient();
  const { data, error } = await sb
    .from('categories')
    .select('id, slug, name, short_name, parent_id, description, icon, i18n_key, sort_order')
    .eq('is_active', true)
    .order('sort_order', { ascending: true });

  if (error) throw error;

  const parents = [];
  const map = new Map();
  for (const row of data || []) {
    if (!row.parent_id) {
      const cat = {
        id: row.slug,
        dbId: row.id,
        slug: row.slug,
        name: row.name,
        shortName: row.short_name || row.name,
        description: row.description || '',
        icon: row.icon || 'Compass',
        i18nKey: row.i18n_key || '',
        subcategories: [],
        subcategoryRecords: [],
      };
      parents.push(cat);
      map.set(row.id, cat);
    }
  }
  for (const row of data || []) {
    if (row.parent_id && map.has(row.parent_id)) {
      const parent = map.get(row.parent_id);
      parent.subcategories.push(row.name);
      parent.subcategoryRecords.push({ id: row.id, slug: row.slug, name: row.name });
    }
  }
  return parents;
}

export async function fetchArtisansFromDb() {
  const sb = assertClient();
  const { data, error } = await sb
    .from('public_artisan_profiles')
    .select('*')
    .order('verified', { ascending: false })
    .order('rating', { ascending: false });
  if (error) throw error;
  return (data || []).map(mapDbArtisanToUi);
}

export async function fetchProductsFromDb({ includeOwnUserId = null } = {}) {
  const sb = assertClient();
  let query = sb
    .from('products')
    .select(PRODUCT_SELECT)
    .order('created_at', { ascending: false })
    .order('id', { ascending: false });

  if (!includeOwnUserId) {
    query = query.in('status', ['published', 'low_stock', 'out_of_stock']);
  }

  const { data, error } = await query;
  if (error) throw error;
  return Promise.all((data || []).map((row, idx) => mapDbProductToUi(row, idx)));
}

export async function fetchProductByKeyFromDb(key) {
  const sb = assertClient();
  const column = isUuid(key) ? 'id' : 'slug';
  const { data, error } = await sb
    .from('products')
    .select(PRODUCT_SELECT)
    .eq(column, key)
    .maybeSingle();
  if (error) throw error;
  return data ? mapDbProductToUi(data) : null;
}

export async function createProductInDb({
  sellerUserId,
  artisanDbId,
  categoryDbId,
  subcategoryDbId = null,
  name,
  description,
  material,
  craftTechnique,
  color,
  dimensions,
  weight,
  origin,
  city,
  state,
  region,
  price,
  unitLabel = 'piece',
  moq = 1,
  stock = 10,
  productionTime = '5–7 days',
  careInstructions = '',
  sellingChannels = ['online', 'direct'],
  status = 'published',
  imageUrls = [],
  bulkTiers = [],
}) {
  const sb = assertClient();
  const slug = `${slugify(name) || 'craft'}-${Date.now().toString(36)}`;

  const { data: product, error } = await sb
    .from('products')
    .insert({
      slug,
      artisan_id: artisanDbId,
      seller_user_id: sellerUserId,
      category_id: categoryDbId,
      subcategory_id: subcategoryDbId,
      name: String(name || '').trim(),
      description: description || '',
      material: material || '',
      craft_technique: craftTechnique || 'Handmade',
      color: color || null,
      dimensions: dimensions || null,
      weight: weight || null,
      origin: origin || null,
      city: city || null,
      state: state || null,
      region: region || 'West India',
      price: Number(price) || 0,
      currency: 'INR',
      unit_label: unitLabel || 'piece',
      moq: Math.max(1, Number(moq) || 1),
      stock: Math.max(0, Number(stock) || 0),
      production_time: productionTime || '5–7 days',
      care_instructions: careInstructions || null,
      selling_channels: Array.isArray(sellingChannels) ? sellingChannels : ['online', 'direct'],
      status,
      is_catalog_sample: false,
    })
    .select('*')
    .single();

  if (error) throw error;

  if (Array.isArray(imageUrls) && imageUrls.length > 0) {
    const rows = imageUrls
      .filter((item) =>
        item && (
          typeof item === 'string' ||
          item.url ||
          item.image_url ||
          item.storagePath ||
          item.storage_path
        )
      )
      .map((item, idx) => ({
        product_id: product.id,
        image_url: typeof item === 'string'
          ? item
          : item.url || item.image_url || item.storagePath || item.storage_path,
        storage_path: typeof item === 'string' ? null : item.storagePath || item.storage_path || null,
        alt_text: name,
        angle_label: idx === 0 ? 'Front View' : `View ${idx + 1}`,
        sort_order: idx,
        is_primary: idx === 0,
        is_studio_processed: Boolean(typeof item === 'object' && item.isStudioProcessed),
      }));
    if (rows.length) {
      const { error: imgErr } = await sb.from('product_images').insert(rows);
      if (imgErr) throw imgErr;
    }
  }

  if (Array.isArray(bulkTiers) && bulkTiers.length > 0) {
    const tierRows = bulkTiers.map((t) => ({
      product_id: product.id,
      min_quantity: Math.max(1, Number(t.minQuantity) || 1),
      max_quantity: t.maxQuantity ? Number(t.maxQuantity) : null,
      unit_price: Number(t.price) || Number(price) || 0,
      tier_label: t.label || null,
      currency: 'INR',
    }));
    const { error: tierErr } = await sb.from('product_pricing').insert(tierRows);
    if (tierErr) throw tierErr;
  }

  return fetchProductByKeyFromDb(product.id);
}

export async function updateProductInDb(productDbId, updates, imageUrls = null) {
  const sb = assertClient();
  const { data, error } = await sb
    .from('products')
    .update(updates)
    .eq('id', productDbId)
    .select('*')
    .single();
  if (error) throw error;

  if (Array.isArray(imageUrls)) {
    const { data: existingImages, error: existingError } = await sb
      .from('product_images')
      .select('id')
      .eq('product_id', productDbId);
    if (existingError) throw existingError;

    const imageRows = imageUrls
      .filter((item) => item?.url || item?.imageUrl || item?.storagePath || item?.id)
      .map((item, index) => ({
        ...(item.id ? { id: item.id } : {}),
        product_id: productDbId,
        image_url: item.url || item.imageUrl || item.originalImageUrl || item.storagePath,
        storage_path: item.storagePath || null,
        alt_text: item.altText || null,
        angle_label: item.angleLabel || (index === 0 ? 'Front View' : `View ${index + 1}`),
        sort_order: index,
        is_primary: index === 0,
        is_studio_processed: Boolean(item.isStudioProcessed),
      }));

    if (imageRows.length) {
      const { error: imageError } = await sb
        .from('product_images')
        .upsert(imageRows, { onConflict: 'id' });
      if (imageError) throw imageError;
    }

    const retainedIds = new Set(imageRows.map((row) => row.id).filter(Boolean));
    const removedIds = (existingImages || [])
      .map((row) => row.id)
      .filter((id) => !retainedIds.has(id));
    if (removedIds.length) {
      const { error: deleteError } = await sb
        .from('product_images')
        .delete()
        .in('id', removedIds);
      if (deleteError) throw deleteError;
    }
  }
  return data;
}

export async function deleteProductInDb(productDbId) {
  const sb = assertClient();
  const { error } = await sb.from('products').delete().eq('id', productDbId);
  if (error) throw error;
}

/* ----------------------------- Storage Helpers ---------------------------- */

function cleanExt(fileOrName) {
  const rawName = typeof fileOrName === 'string' ? fileOrName : fileOrName?.name || '';
  const match = rawName.match(/\.([a-z0-9]{2,5})$/i);
  if (match) return match[1].toLowerCase().replace('jpeg', 'jpg');
  const mime = fileOrName?.type || '';
  if (mime.includes('webp')) return 'webp';
  if (mime.includes('png')) return 'png';
  return 'jpg';
}

export async function uploadProductImage(userId, productKey, fileOrBlob, filename = '') {
  const sb = assertClient();
  const ext = cleanExt(filename || fileOrBlob);
  const path = `${userId}/${slugify(productKey) || 'product'}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await sb.storage
    .from('product-images')
    .upload(path, fileOrBlob, {
      contentType: fileOrBlob?.type || (ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg'),
      upsert: true,
    });
  if (error) throw error;
  const { data } = sb.storage.from('product-images').getPublicUrl(path);
  return { storagePath: path, publicUrl: data.publicUrl };
}

export async function uploadProfileImage(userId, fileOrBlob, filename = '') {
  const sb = assertClient();
  const ext = cleanExt(filename || fileOrBlob);
  const path = `${userId}/avatar-${Date.now()}.${ext}`;
  const { error } = await sb.storage
    .from('profile-images')
    .upload(path, fileOrBlob, {
      contentType: fileOrBlob?.type || (ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg'),
      upsert: true,
    });
  if (error) throw error;
  const { data } = sb.storage.from('profile-images').getPublicUrl(path);
  return { storagePath: path, publicUrl: data.publicUrl };
}

export async function uploadAiProcessedImage(userId, assetKey, fileOrBlob, filename = '') {
  const sb = assertClient();
  const ext = cleanExt(filename || fileOrBlob);
  const path = `${userId}/${slugify(assetKey) || 'studio'}-${Date.now()}.${ext}`;
  const { error } = await sb.storage
    .from('ai-processed-images')
    .upload(path, fileOrBlob, {
      contentType: fileOrBlob?.type || (ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg'),
      upsert: true,
    });
  if (error) throw error;
  const { data } = await sb.storage.from('ai-processed-images').createSignedUrl(path, 3600);
  return { storagePath: path, signedUrl: data?.signedUrl || null };
}

export async function getAiSignedUrl(storagePath, expiresInSeconds = 3600) {
  const sb = assertClient();
  const { data, error } = await sb.storage
    .from('ai-processed-images')
    .createSignedUrl(storagePath, expiresInSeconds);
  if (error) throw error;
  return data.signedUrl;
}

/* ----------------------------- AI Persistence ----------------------------- */

export async function saveAiCatalogRecord(userId, payload) {
  const sb = assertClient();
  const { data, error } = await sb
    .from('ai_catalogs')
    .insert({
      user_id: userId,
      product_id: payload.productId || null,
      source_language: payload.sourceLanguage || 'en',
      raw_transcript: payload.rawTranscript || null,
      extracted_facts: payload.extractedFacts || {},
      generated_outputs: payload.generatedOutputs || {},
      english_title: payload.englishTitle || null,
      english_description: payload.englishDescription || null,
      hindi_title: payload.hindiTitle || null,
      hindi_description: payload.hindiDescription || null,
      keywords: Array.isArray(payload.keywords) ? payload.keywords : [],
      status: payload.status || 'draft',
    })
    .select('*')
    .single();
  if (error) throw error;
  return data;
}

export async function fetchMyAiCatalogs(userId) {
  const sb = assertClient();
  const { data, error } = await sb
    .from('ai_catalogs')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function saveAiPricingRecord(userId, payload) {
  const sb = assertClient();
  const { data, error } = await sb
    .from('ai_pricing')
    .insert({
      user_id: userId,
      product_id: payload.productId || null,
      product_name: payload.productName || null,
      material_cost: Number(payload.materialCost) || 0,
      labour_cost: Number(payload.labourCost) || 0,
      packaging_cost: Number(payload.packagingCost) || 0,
      other_cost: Number(payload.otherCost) || 0,
      total_cost: Number(payload.totalCost) || 0,
      quantity: Math.max(1, Number(payload.quantity) || 1),
      hours_spent: Number(payload.hoursSpent) || 0,
      quality_tier: payload.qualityTier || null,
      complexity_tier: payload.complexityTier || null,
      recommended_price: payload.recommendedPrice ?? null,
      range_min: payload.rangeMin ?? null,
      range_max: payload.rangeMax ?? null,
      market_avg: payload.marketAvg ?? null,
      selected_price: payload.selectedPrice ?? null,
      analysis_payload: payload.analysisPayload || {},
      status: payload.status || 'saved',
    })
    .select('*')
    .single();
  if (error) throw error;
  return data;
}

export async function fetchMyAiPricing(userId) {
  const sb = assertClient();
  const { data, error } = await sb
    .from('ai_pricing')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function saveImageStudioAssetRecord(userId, payload) {
  const sb = assertClient();
  const { data, error } = await sb
    .from('image_studio_assets')
    .insert({
      user_id: userId,
      product_id: payload.productId || null,
      original_filename: payload.originalFilename || null,
      original_storage_path: payload.originalStoragePath || null,
      processed_storage_path: payload.processedStoragePath || null,
      processed_url: payload.processedUrl || null,
      bucket_name: payload.bucketName || 'ai-processed-images',
      preset_id: payload.presetId || null,
      output_format: payload.outputFormat || null,
      mime_type: payload.mimeType || 'image/png',
      width: payload.width ?? null,
      height: payload.height ?? null,
      byte_length: payload.byteLength ?? null,
      lighting_settings: payload.lightingSettings || {},
      shadow_settings: payload.shadowSettings || {},
      transform_settings: payload.transformSettings || {},
      provider: payload.provider || 'local-canvas',
    })
    .select('*')
    .single();
  if (error) throw error;
  return data;
}

export async function fetchMyImageStudioAssets(userId) {
  const sb = assertClient();
  const { data, error } = await sb
    .from('image_studio_assets')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

/* ----------------------------- Notifications ------------------------------ */

export async function markNotificationReadInDb(notificationId) {
  const sb = assertClient();
  const { error } = await sb
    .from('notifications')
    .update({ is_read: true })
    .eq('id', notificationId);
  if (error) throw error;
}
