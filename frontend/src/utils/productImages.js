import { supabase } from '../lib/supabase';

const STORAGE_BUCKETS = new Set(['product-images', 'ai-processed-images']);
const PRIVATE_BUCKETS = new Set(['ai-processed-images']);

function parseStorageReference(value) {
  const raw = String(value || '').trim();
  if (!raw) return null;

  let pathname = raw;
  if (/^https?:\/\//i.test(raw)) {
    try {
      pathname = new URL(raw).pathname;
    } catch {
      return null;
    }
  }

  const storageMatch = pathname.match(
    /\/storage\/v1\/object\/(?:public|sign)\/([^/]+)\/(.+)$/i
  );
  if (storageMatch) {
    return {
      bucket: decodeURIComponent(storageMatch[1]),
      path: storageMatch[2]
        .split('/')
        .map((part) => decodeURIComponent(part))
        .join('/'),
    };
  }

  const cleanPath = pathname.replace(/^\/+/, '');
  const firstSeparator = cleanPath.indexOf('/');
  const possibleBucket = firstSeparator > 0 ? cleanPath.slice(0, firstSeparator) : '';
  if (STORAGE_BUCKETS.has(possibleBucket)) {
    return {
      bucket: possibleBucket,
      path: cleanPath.slice(firstSeparator + 1),
    };
  }

  if (raw.startsWith('/') || raw.startsWith('./') || raw.startsWith('../')) {
    return null;
  }

  return { bucket: 'product-images', path: cleanPath };
}

function getImageCandidates(value) {
  if (value === null || value === undefined || value === '') return [];
  if (Array.isArray(value)) return value.flatMap(getImageCandidates);

  if (typeof value === 'string') {
    const raw = value.trim();
    if (!raw) return [];
    if (raw.startsWith('[') || raw.startsWith('{')) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed !== value) return getImageCandidates(parsed);
      } catch {
        return [raw];
      }
    }
    return [raw];
  }

  if (typeof value === 'object') {
    const nested = value.images || value.image_urls || value.imageUrls;
    if (Array.isArray(nested)) return nested.flatMap(getImageCandidates);
    return [value];
  }

  return [];
}

async function resolveImageCandidate(candidate) {
  if (typeof candidate === 'object' && candidate) {
    const url =
      candidate.url ||
      candidate.image_url ||
      candidate.imageUrl ||
      candidate.src ||
      candidate.public_url ||
      candidate.publicUrl;
    const storagePath =
      candidate.storage_path ||
      candidate.storagePath ||
      candidate.path;

    if (url) {
      const resolvedUrl = await resolveImageCandidate(url);
      if (resolvedUrl) return resolvedUrl;
    }
    return storagePath ? resolveImageCandidate(storagePath) : null;
  }

  const raw = String(candidate || '').trim();
  if (!raw) return null;
  if (/^(data:image\/|blob:)/i.test(raw)) return raw;

  const localPath = raw.replace(/^\/+/, '');
  if (
    localPath.startsWith('images/products/') &&
    !localPath.split(/[?#]/, 1)[0].split('/').includes('..')
  ) {
    return `/${localPath}`;
  }

  const isHttpUrl = /^https?:\/\//i.test(raw);
  if (isHttpUrl && !raw.includes('/storage/v1/object/')) return raw;
  if (raw.startsWith('/') && !raw.startsWith('/storage/v1/object/')) return raw;

  const reference = parseStorageReference(raw);
  if (!reference?.path || !supabase) return null;

  const storage = supabase.storage.from(reference.bucket);
  if (PRIVATE_BUCKETS.has(reference.bucket)) {
    const { data, error } = await storage.createSignedUrl(reference.path, 3600);
    if (error) {
      if (import.meta.env?.DEV) {
        console.warn('[Product Images] Could not sign private image path:', error.message);
      }
      return null;
    }
    return data?.signedUrl || null;
  }

  return storage.getPublicUrl(reference.path).data?.publicUrl || null;
}

export async function resolveProductImage(value) {
  for (const candidate of getImageCandidates(value)) {
    const resolved = await resolveImageCandidate(candidate);
    if (resolved) return resolved;
  }
  return null;
}

export async function resolveProductImages(value) {
  const candidates = getImageCandidates(value);
  const resolved = await Promise.all(candidates.map(resolveImageCandidate));
  return resolved.filter(Boolean);
}
