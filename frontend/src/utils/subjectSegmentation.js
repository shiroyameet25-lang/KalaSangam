/**
 * Local client-side subject isolation, alpha mask extraction & silhouette
 * shadow generator using HTML5 Canvas (ZERO fake AI, ZERO external API key).
 *
 * Strategy:
 * 1. Sample background colors across all 4 image edges.
 * 2. Edge-connected flood fill removes only background pixels connected to the
 *    outer frame — preserving matching colors INSIDE the product silhouette.
 * 3. Soft feathered alpha edge reduces jagged borders.
 * 4. Returns an isolated transparent cutout canvas + silhouette mask canvas
 *    used directly to cast a real shape-following Natural Shadow.
 */

const MAX_PROCESS_DIM = 720;

function colorDist(r1, g1, b1, r2, g2, b2) {
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  return Math.sqrt(dr * dr * 0.299 + dg * dg * 0.587 + db * db * 0.114);
}

function loadImageWithTimeout(src, timeoutMs = 15000) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const timer = setTimeout(() => {
      reject(new Error('timeout'));
    }, timeoutMs);
    img.onload = () => {
      clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      clearTimeout(timer);
      reject(new Error('load-error'));
    };
    img.src = src;
  });
}

function sampleBorderColors(data, w, h) {
  const samples = [];
  const stepX = Math.max(1, Math.floor(w / 24));
  const stepY = Math.max(1, Math.floor(h / 24));

  const push = (x, y) => {
    const i = (y * w + x) * 4;
    samples.push([data[i], data[i + 1], data[i + 2]]);
  };

  for (let x = 0; x < w; x += stepX) {
    push(x, 0);
    push(x, Math.min(h - 1, 2));
    push(x, h - 1);
    push(x, Math.max(0, h - 3));
  }
  for (let y = 0; y < h; y += stepY) {
    push(0, y);
    push(Math.min(w - 1, 2), y);
    push(w - 1, y);
    push(Math.max(0, w - 3), y);
  }

  // Simple greedy palette clustering (up to 6 dominant edge tones)
  const clusters = [];
  for (const [r, g, b] of samples) {
    let matched = null;
    for (const c of clusters) {
      if (colorDist(r, g, b, c.r, c.g, c.b) < 24) {
        matched = c;
        break;
      }
    }
    if (matched) {
      const n = matched.n + 1;
      matched.r = (matched.r * matched.n + r) / n;
      matched.g = (matched.g * matched.n + g) / n;
      matched.b = (matched.b * matched.n + b) / n;
      matched.n = n;
    } else if (clusters.length < 6) {
      clusters.push({ r, g, b, n: 1 });
    }
  }
  return clusters.sort((a, b) => b.n - a.n);
}

export async function isolateProductLocally(imageSrc, { tolerance = 28 } = {}) {
  const img = await loadImageWithTimeout(imageSrc, 15000);
  const scale = Math.min(1, MAX_PROCESS_DIM / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));

  const workCanvas = document.createElement('canvas');
  workCanvas.width = w;
  workCanvas.height = h;
  const ctx = workCanvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, w, h);

  const imageData = ctx.getImageData(0, 0, w, h);
  const data = imageData.data;

  // Detect if image already contains real transparency (e.g. pre-isolated PNG)
  let preTransparent = 0;
  for (let p = 3; p < data.length; p += 16) {
    if (data[p] < 180) preTransparent++;
  }
  const hasExistingAlpha = preTransparent > (data.length / 16) * 0.05;

  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = w;
  maskCanvas.height = h;
  const mctx = maskCanvas.getContext('2d');
  const maskData = mctx.createImageData(w, h);

  let bgCount = 0;

  if (hasExistingAlpha) {
    for (let i = 0; i < w * h; i++) {
      const a = data[i * 4 + 3];
      if (a < 30) bgCount++;
      maskData.data[i * 4] = 28;
      maskData.data[i * 4 + 1] = 22;
      maskData.data[i * 4 + 2] = 16;
      maskData.data[i * 4 + 3] = a;
    }
    mctx.putImageData(maskData, 0, 0);
  } else {
    const bgPalette = sampleBorderColors(data, w, h);
    const tol = Math.max(8, Math.min(72, Number(tolerance) || 28));
    const softTol = tol + 16;

    const visited = new Uint8Array(w * h);
    const isBg = new Uint8Array(w * h);
    const queue = new Int32Array(w * h);
    let head = 0;
    let tail = 0;

    const distToBg = (idx) => {
      const r = data[idx * 4];
      const g = data[idx * 4 + 1];
      const b = data[idx * 4 + 2];
      let minD = 999;
      for (let c = 0; c < bgPalette.length; c++) {
        const d = colorDist(r, g, b, bgPalette[c].r, bgPalette[c].g, bgPalette[c].b);
        if (d < minD) minD = d;
      }
      return minD;
    };

    const seed = (x, y) => {
      const idx = y * w + x;
      if (visited[idx]) return;
      visited[idx] = 1;
      if (distToBg(idx) <= tol) {
        isBg[idx] = 1;
        queue[tail++] = idx;
      }
    };

    for (let x = 0; x < w; x++) {
      seed(x, 0);
      seed(x, h - 1);
    }
    for (let y = 0; y < h; y++) {
      seed(0, y);
      seed(w - 1, y);
    }

    while (head < tail) {
      const cur = queue[head++];
      const cx = cur % w;
      const cy = (cur - cx) / w;
      bgCount++;

      const neighbors = [
        cx > 0 ? cur - 1 : -1,
        cx + 1 < w ? cur + 1 : -1,
        cy > 0 ? cur - w : -1,
        cy + 1 < h ? cur + w : -1,
      ];
      for (let k = 0; k < 4; k++) {
        const n = neighbors[k];
        if (n < 0 || visited[n]) continue;
        visited[n] = 1;
        if (distToBg(n) <= tol) {
          isBg[n] = 1;
          queue[tail++] = n;
        }
      }
    }

    // Soft feathered boundary edge (1-pixel outer transition)
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = y * w + x;
        const p = idx * 4;
        if (isBg[idx]) {
          data[p + 3] = 0;
        } else {
          const touchesBg =
            (x > 0 && isBg[idx - 1]) ||
            (x + 1 < w && isBg[idx + 1]) ||
            (y > 0 && isBg[idx - w]) ||
            (y + 1 < h && isBg[idx + w]);
          if (touchesBg) {
            const d = distToBg(idx);
            if (d < softTol) {
              const frac = Math.max(0.18, Math.min(1, (d - tol * 0.4) / (softTol - tol * 0.4)));
              data[p + 3] = Math.round(data[p + 3] * frac);
            }
          }
        }
        maskData.data[p] = 28;
        maskData.data[p + 1] = 22;
        maskData.data[p + 2] = 16;
        maskData.data[p + 3] = data[p + 3];
      }
    }
    ctx.putImageData(imageData, 0, 0);
    mctx.putImageData(maskData, 0, 0);
  }

  const fgRatio = 1 - bgCount / (w * h);
  const confidence =
    hasExistingAlpha
      ? 'high'
      : fgRatio >= 0.08 && fgRatio <= 0.86
        ? 'good'
        : 'low';

  return {
    cutoutCanvas: workCanvas,
    maskCanvas,
    cutoutDataUrl: workCanvas.toDataURL('image/png'),
    maskDataUrl: maskCanvas.toDataURL('image/png'),
    width: w,
    height: h,
    coverageRatio: Number(fgRatio.toFixed(3)),
    hasExistingAlpha,
    confidence,
    method: hasExistingAlpha ? 'alpha-preserved' : 'local-edge-floodfill',
  };
}

/**
 * Generates a realistic silhouette shadow canvas tinted from the product's
 * ACTUAL alpha mask (never the full rectangle!).
 */
export function drawSilhouetteShadow(
  ctx,
  { maskCanvas, centerX, centerY, drawW, drawH, rotationRad, shadow, isDarkBg = false }
) {
  if (!shadow?.enabled || !maskCanvas) return;

  const angleRad = (((Number(shadow.direction ?? 135) || 0) - 90) * Math.PI) / 180;
  const distPx = ((Number(shadow.distance ?? 24) || 0) / 100) * Math.max(drawW, drawH) * 0.22;
  const ox = Math.cos(angleRad) * distPx;
  const oy = Math.sin(angleRad) * distPx + (Number(shadow.offsetY) || 0) * drawH * 0.004;

  const sizeScale = Math.max(0.75, Math.min(1.25, (Number(shadow.size ?? 100) || 100) / 100));
  const blurPx = Math.max(
    1,
    Math.round(
      ((Number(shadow.blur ?? 45) || 0) / 100) * 28 +
        ((Number(shadow.softness ?? 55) || 0) / 100) * 14
    )
  );
  const alpha = Math.max(
    0.04,
    Math.min(0.85, ((Number(shadow.opacity ?? 40) || 0) / 100) * (isDarkBg ? 0.8 : 0.62))
  );

  ctx.save();
  ctx.translate(centerX + ox, centerY + oy);
  ctx.rotate(rotationRad);
  ctx.globalAlpha = alpha;
  ctx.filter = `blur(${blurPx}px)`;
  ctx.drawImage(
    maskCanvas,
    (-drawW * sizeScale) / 2,
    (-drawH * sizeScale) / 2,
    drawW * sizeScale,
    drawH * sizeScale
  );
  ctx.restore();
}
