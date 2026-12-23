/**
 * Centralized API client for KalaSangam backend requests.
 * All backend URLs derive strictly from VITE_API_BASE_URL.
 */
export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'
).replace(/\/$/, '');

const DEFAULT_TIMEOUT_MS = 30000;

export class ApiClientError extends Error {
  constructor(message, { code = 'API_ERROR', status = 0 } = {}) {
    super(message);
    this.name = 'ApiClientError';
    this.code = code;
    this.status = status;
  }
}

export function buildApiUrl(path = '') {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${normalized}`;
}

/**
 * Performs a fetch against the KalaSangam backend with linked abort + timeout
 * handling, FormData/JSON body detection, and normalized error classification.
 *
 * Returns the raw `Response` on HTTP 2xx so callers can consume JSON or binary
 * payloads (e.g. transparent PNG blobs) safely.
 */
export async function apiRequest(
  path,
  { method = 'GET', body, headers, signal, timeoutMs = DEFAULT_TIMEOUT_MS } = {}
) {
  const url = buildApiUrl(path);
  const controller = new AbortController();
  let timedOut = false;

  const onCallerAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) {
      throw new ApiClientError('Request cancelled.', { code: 'CANCELLED' });
    }
    signal.addEventListener('abort', onCallerAbort, { once: true });
  }

  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  const finalHeaders = new Headers(headers || {});
  let finalBody = body;

  if (
    body !== undefined &&
    body !== null &&
    !isFormData &&
    typeof body === 'object' &&
    !(body instanceof Blob) &&
    typeof body !== 'string'
  ) {
    if (!finalHeaders.has('Content-Type')) {
      finalHeaders.set('Content-Type', 'application/json');
    }
    finalBody = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(url, {
      method,
      body: finalBody,
      headers: finalHeaders,
      signal: controller.signal,
    });
  } catch (err) {
    if (timedOut) {
      throw new ApiClientError('Processing timed out. Please try again.', {
        code: 'TIMEOUT',
      });
    }
    if (err?.name === 'AbortError') {
      throw new ApiClientError('Request cancelled.', { code: 'CANCELLED' });
    }
    throw new ApiClientError('Unable to connect to KalaSangam server.', {
      code: 'NETWORK_ERROR',
    });
  } finally {
    clearTimeout(timeoutId);
    if (signal) signal.removeEventListener('abort', onCallerAbort);
  }

  if (!response.ok) {
    let payload = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }

    if (response.status === 404) {
      throw new ApiClientError('API endpoint not found.', {
        code: 'NOT_FOUND',
        status: 404,
      });
    }

    if (response.status === 504 || payload?.code === 'API_TIMEOUT') {
      throw new ApiClientError('Processing timed out. Please try again.', {
        code: 'TIMEOUT',
        status: response.status,
      });
    }

    if (response.status === 413) {
      throw new ApiClientError(
        'This image is too large. Please upload a smaller image.',
        { code: 'IMAGE_TOO_LARGE', status: 413 }
      );
    }

    if (response.status === 415 || response.status === 400) {
      throw new ApiClientError(
        payload?.message || 'Please upload a valid JPG, PNG or WEBP image.',
        { code: payload?.code || 'INVALID_IMAGE', status: response.status }
      );
    }

    if (response.status >= 500) {
      throw new ApiClientError(
        payload?.message || 'Server error. Please try again.',
        { code: payload?.code || 'SERVER_ERROR', status: response.status }
      );
    }

    throw new ApiClientError(
      payload?.message || 'Request failed. Please try again.',
      { code: payload?.code || 'API_ERROR', status: response.status }
    );
  }

  return response;
}

async function parseResponse(response, responseType = 'json') {
  if (responseType === 'blob') return response.blob();
  if (responseType === 'raw') return response;
  return response.json();
}

/**
 * Reusable HTTP method helpers for future KalaSangam backend endpoints.
 */
export const apiClient = {
  async get(path, { responseType = 'json', ...options } = {}) {
    const res = await apiRequest(path, { ...options, method: 'GET' });
    return parseResponse(res, responseType);
  },
  async post(path, body, { responseType = 'json', ...options } = {}) {
    const res = await apiRequest(path, { ...options, method: 'POST', body });
    return parseResponse(res, responseType);
  },
  async put(path, body, { responseType = 'json', ...options } = {}) {
    const res = await apiRequest(path, { ...options, method: 'PUT', body });
    return parseResponse(res, responseType);
  },
  async patch(path, body, { responseType = 'json', ...options } = {}) {
    const res = await apiRequest(path, { ...options, method: 'PATCH', body });
    return parseResponse(res, responseType);
  },
  async delete(path, { responseType = 'json', ...options } = {}) {
    const res = await apiRequest(path, { ...options, method: 'DELETE' });
    return parseResponse(res, responseType);
  },
};

/**
 * Checks GET /api/health to verify frontend-to-backend connectivity.
 */
export async function checkBackendHealth({ timeoutMs = 8000 } = {}) {
  return apiClient.get('/api/health', { timeoutMs });
}
