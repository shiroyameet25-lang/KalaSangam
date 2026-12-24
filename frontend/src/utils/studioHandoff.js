import { drawSilhouetteShadow } from './subjectSegmentation';

/**
 * Canonical studio presets, output formats, shared coordinate math,
 * silhouette-shadow HTML5 Canvas compositor -> Blob PNG/JPEG exporter,
 * and Add Product handoff.
 */

export const STUDIO_PRESETS = [
  {
    id: 'clean-white',
    name: 'Clean White Studio',
    subtitle: 'Crisp pure white',
    bgCss: 'linear-gradient(180deg, #FFFFFF 0%, #F7F7F5 100%)',
    canvasStops: ['#FFFFFF', '#FCFCFB', '#F4F4F1'],
    swatch: '#FFFFFF',
    dark: false,
    texture: false,
    transparent: false,
  },
  {
    id: 'warm-neutral',
    name: 'Warm Neutral Studio',
    subtitle: 'Ivory travertine tone',
    bgCss: 'radial-gradient(circle at 50% 24%, #FDFBF7 0%, #F2E8D9 58%, #E1D1BC 100%)',
    canvasStops: ['#FDFBF7', '#F2E8D9', '#E1D1BC'],
    swatch: '#EBDCCB',
    dark: false,
    texture: false,
    transparent: false,
  },
  {
    id: 'premium-artisan',
    name: 'Premium Artisan Studio',
    subtitle: 'Warm woven heritage',
    bgCss: 'radial-gradient(circle at 50% 28%, #EFE2CE 0%, #DFCCB0 62%, #C9B190 100%)',
    canvasStops: ['#EFE2CE', '#DFCCB0', '#C9B190'],
    swatch: '#D4BE9E',
    dark: false,
    texture: true,
    transparent: false,
  },
  {
    id: 'soft-earth',
    name: 'Soft Earth-Tone Studio',
    subtitle: 'Muted clay & linen',
    bgCss: 'linear-gradient(180deg, #EFEAE2 0%, #E5DDD0 65%, #D6CBB8 100%)',
    canvasStops: ['#EFEAE2', '#E5DDD0', '#D6CBB8'],
    swatch: '#DDD3C3',
    dark: false,
    texture: false,
    transparent: false,
  },
  {
    id: 'transparent',
    name: 'Transparent / Cutout',
    subtitle: 'Isolated PNG cutout',
    bgCss:
      'repeating-conic-gradient(#EAE4DA 0% 25%, #FFFFFF 0% 50%) 50% / 22px 22px',
    canvasStops: ['transparent', 'transparent', 'transparent'],
    swatch: '#F2ECE1',
    dark: false,
    texture: false,
    transparent: true,
  },
];

export const OUTPUT_FORMATS = [
  { id: 'marketplace', label: 'Marketplace', ratioLabel: '1:1', w: 1, h: 1, exportW: 1200, exportH: 1200 },
  { id: 'product-catalog', label: 'Product Catalog', ratioLabel: '4:5', w: 4, h: 5, exportW: 1080, exportH: 1350 },
  { id: 'social', label: 'Social', ratioLabel: '1:1', w: 1, h: 1, exportW: 1080, exportH: 1080 },
  { id: 'b2b-catalog', label: 'B2B Catalog', ratioLabel: '3:4', w: 3, h: 4, exportW: 960, exportH: 1280 },
];

export const DEFAULT_TRANSFORM = {
  x: 0,
  y: 0,
  scale: 1,
  rotation: 0,
};

export const DEFAULT_SHADOW = {
  enabled: true,
  opacity: 42,
  blur: 45,
  distance: 28,
  direction: 135,
  softness: 55,
  size: 100,
  offsetY: 0,
};

export const DEFAULT_LIGHTING = {
  brightness: 100,
  contrast: 100,
  highlights: 0,
  shadows: 0,
  warmth: 0,
};

export function getCanvasPlacement(transform) {
  const safeX = Number(transform?.x) || 0;
  const safeY = Number(transform?.y) || 0;
  const safeScale = Math.max(0.5, Math.min(2.0, Number(transform?.scale) || 1));
  const safeRotation = Math.max(-180, Math.min(180, Number(transform?.rotation) || 0));

  return {
    centerXPercent: 50 + safeX * 0.4,
    centerYPercent: 50 + safeY * 0.4,
    scale: safeScale,
    rotation: safeRotation,
  };
}

export function buildLightingFilter(lighting = DEFAULT_LIGHTING) {
  const brightBase = (lighting.brightness ?? 100) / 100;
  const hl = (lighting.highlights ?? 0) / 100;
  const sh = (lighting.shadows ?? 0) / 100;
  const b = Math.max(0.65, Math.min(1.5,
    brightBase + (hl * 0.18) + (sh * 0.12)
  ));
  const c = Math.max(0.75, Math.min(1.5,
    (lighting.contrast ?? 100) / 100 + (hl - sh) * 0.12
  ));
  const w = Math.max(0, Math.min(0.35, ((lighting.warmth ?? 0) / 100) * 0.28));
  return `brightness(${b.toFixed(3)}) contrast(${c.toFixed(3)}) sepia(${w.toFixed(3)})`;
}

function loadHtmlImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export const STUDIO_SOURCE_KEY = 'kalasangam_studio_source_v1';
export const STUDIO_FINAL_KEY = 'kalasangam_studio_final_v1';

export function saveStudioSourceImage(imageObj) {
  try {
    if (!imageObj?.url || imageObj.url.startsWith('blob:')) return;
    window.sessionStorage.setItem(STUDIO_SOURCE_KEY, JSON.stringify(imageObj));
  } catch {
    // ignore storage limits
  }
}

export function loadStudioSourceImage() {
  try {
    const raw = window.sessionStorage.getItem(STUDIO_SOURCE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveStudioFinalImage(payload) {
  try {
    window.sessionStorage.setItem(STUDIO_FINAL_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function consumeStudioFinalImage() {
  try {
    const raw = window.sessionStorage.getItem(STUDIO_FINAL_KEY);
    if (!raw) return null;
    window.sessionStorage.removeItem(STUDIO_FINAL_KEY);
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/**
 * Composites Studio Backdrop (or transparent) → REAL Silhouette Shadow from
 * Product Mask → Isolated Product with Lighting, Position, Scale & Rotation.
 * Returns PNG or JPEG Blob matching live preview pixel-for-pixel.
 */
export async function renderStudioCompositionToBlob({
  imageSrc,
  cutoutCanvas,
  cutoutSrc,
  maskCanvas,
  maskSrc,
  preset,
  format,
  transform,
  shadow,
  lighting,
  mimeType = 'image/png',
}) {
  const width = format.exportW || 1200;
  const height = format.exportH || 1200;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (!preset.transparent || mimeType === 'image/jpeg') {
    if (preset.id === 'clean-white' || preset.id === 'soft-earth' || preset.transparent) {
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, preset.transparent ? '#FFFFFF' : preset.canvasStops[0]);
      grad.addColorStop(0.68, preset.transparent ? '#FAF7F2' : preset.canvasStops[1]);
      grad.addColorStop(1, preset.transparent ? '#F2ECE1' : preset.canvasStops[2]);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    } else {
      const rad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.28,
        width * 0.05,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.78
      );
      rad.addColorStop(0, preset.canvasStops[0]);
      rad.addColorStop(0.6, preset.canvasStops[1]);
      rad.addColorStop(1, preset.canvasStops[2]);
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, width, height);
    }

    if (preset.texture) {
      ctx.save();
      ctx.strokeStyle = 'rgba(110, 78, 46, 0.06)';
      ctx.lineWidth = 1;
      const step = Math.round(width / 26);
      for (let x = 0; x < width; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  const source = cutoutCanvas || (cutoutSrc ? await loadHtmlImage(cutoutSrc) : await loadHtmlImage(imageSrc));
  const resolvedMask = maskCanvas || (maskSrc ? await loadHtmlImage(maskSrc) : null);
  const srcW = source.width || source.naturalWidth;
  const srcH = source.height || source.naturalHeight;
  const { centerXPercent, centerYPercent, scale, rotation } = getCanvasPlacement(transform);
  const rotationRad = (rotation * Math.PI) / 180;

  const fitScale = Math.min((width * 0.78) / srcW, (height * 0.78) / srcH);
  const drawW = srcW * fitScale * scale;
  const drawH = srcH * fitScale * scale;
  const centerX = (centerXPercent / 100) * width;
  const centerY = (centerYPercent / 100) * height;

  // REAL Silhouette Shadow from the product alpha mask (behind the subject!)
  if (shadow?.enabled && resolvedMask) {
    drawSilhouetteShadow(ctx, {
      maskCanvas: resolvedMask,
      centerX,
      centerY,
      drawW,
      drawH,
      rotationRad,
      shadow,
      isDarkBg: preset.dark,
    });
  }

  // Isolated product with subtle lighting preservation
  ctx.save();
  ctx.translate(centerX, centerY);
  ctx.rotate(rotationRad);
  ctx.filter = buildLightingFilter(lighting);
  ctx.drawImage(source, -drawW / 2, -drawH / 2, drawW, drawH);
  ctx.restore();

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) reject(new Error('Failed to export canvas image'));
        else resolve(blob);
      },
      mimeType,
      mimeType === 'image/jpeg' ? 0.92 : 0.95
    );
  });
}

export function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}
