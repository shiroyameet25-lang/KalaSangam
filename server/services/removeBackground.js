const REMOVE_BG_ENDPOINT = 'https://api.remove.bg/v1.0/removebg';
const REQUEST_TIMEOUT_MS = 35000;

export class ImageStudioError extends Error {
  constructor(status, code, message, detail = '') {
    super(message);
    this.name = 'ImageStudioError';
    this.status = status;
    this.code = code;
    this.detail = detail;
  }
}

export function isRemoveBgConfigured() {
  const key = (process.env.REMOVE_BG_API_KEY || '').trim();
  return Boolean(key && key !== 'your_api_key_here');
}

/**
 * Sends an uploaded image buffer to the official remove.bg HTTP API
 * and returns a real transparent PNG buffer plus returned metadata.
 *
 * The API key is read strictly from server-side process.env.REMOVE_BG_API_KEY.
 */
export async function removeBackgroundWithApi(file) {
  const apiKey = (process.env.REMOVE_BG_API_KEY || '').trim();

  if (!apiKey || apiKey === 'your_api_key_here') {
    throw new ImageStudioError(
      503,
      'API_NOT_CONFIGURED',
      'AI Studio API not configured',
      'Connect REMOVE_BG_API_KEY in server/.env to enable real AI background removal.'
    );
  }

  const formData = new FormData();
  const blob = new Blob([file.buffer], { type: file.mimetype });
  formData.append('image_file', blob, file.originalname || 'product-photo.jpg');
  formData.append('size', 'auto');
  formData.append('format', 'png');
  // 'auto' handles flowers, textiles, ceramics, woodcraft & general products cleanly
  formData.append('type', 'auto');
  formData.append('crop', 'false');

  let response;
  try {
    response = await fetch(REMOVE_BG_ENDPOINT, {
      method: 'POST',
      headers: {
        'X-Api-Key': apiKey,
      },
      body: formData,
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (err) {
    if (err?.name === 'TimeoutError' || err?.name === 'AbortError') {
      throw new ImageStudioError(
        504,
        'TIMEOUT',
        'Background removal timed out',
        'The AI service took too long to respond. Please try again with a smaller image.'
      );
    }
    throw new ImageStudioError(
      502,
      'NETWORK_ERROR',
      'Unable to reach AI background removal service',
      'Check your server internet connection and try again.'
    );
  }

  if (!response.ok) {
    let providerMessage = '';
    try {
      const errorJson = await response.json();
      providerMessage =
        errorJson?.errors?.[0]?.title ||
        errorJson?.errors?.[0]?.detail ||
        '';
    } catch {
      providerMessage = await response.text().catch(() => '');
    }

    if (response.status === 401 || response.status === 403) {
      throw new ImageStudioError(
        401,
        'AUTH_ERROR',
        'Invalid remove.bg API key',
        providerMessage || 'Verify REMOVE_BG_API_KEY in server/.env and restart the server.'
      );
    }
    if (response.status === 402) {
      throw new ImageStudioError(
        402,
        'CREDITS_EXHAUSTED',
        'API credit limit reached',
        providerMessage || 'Your remove.bg account has no remaining credits.'
      );
    }
    if (response.status === 429) {
      throw new ImageStudioError(
        429,
        'RATE_LIMIT',
        'Too many requests',
        providerMessage || 'The remove.bg rate limit was reached. Please wait a moment and try again.'
      );
    }
    if (response.status === 400) {
      throw new ImageStudioError(
        400,
        'INVALID_IMAGE',
        'Unsupported or unreadable image',
        providerMessage || 'Please upload a clear JPG, PNG, or WEBP product photograph.'
      );
    }

    throw new ImageStudioError(
      502,
      'PROVIDER_ERROR',
      'AI service temporarily unavailable',
      providerMessage || `Provider returned HTTP ${response.status}.`
    );
  }

  const arrayBuffer = await response.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const contentType = response.headers.get('content-type') || 'image/png';

  if (!buffer.length || !contentType.includes('png')) {
    throw new ImageStudioError(
      502,
      'INVALID_PROVIDER_RESPONSE',
      'Unexpected response from background removal API',
      `Expected transparent PNG output, received "${contentType}" (${buffer.length} bytes).`
    );
  }

  return {
    buffer,
    byteLength: buffer.length,
    contentType: 'image/png',
    creditsCharged: response.headers.get('x-credits-charged') || null,
    width: Number(response.headers.get('x-width')) || null,
    height: Number(response.headers.get('x-height')) || null,
    foregroundTop: Number(response.headers.get('x-foreground-top')) || null,
    foregroundLeft: Number(response.headers.get('x-foreground-left')) || null,
    foregroundWidth: Number(response.headers.get('x-foreground-width')) || null,
    foregroundHeight: Number(response.headers.get('x-foreground-height')) || null,
  };
}
