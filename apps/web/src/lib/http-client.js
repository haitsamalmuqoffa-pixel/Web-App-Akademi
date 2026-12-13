/**
 * Typed HTTP client error thrown on non-2xx API responses or network failures.
 * Designed for TanStack Query error handling and smart retry logic.
 */
export class ApiClientError extends Error {
  /**
   * @param {number} status
   * @param {string} message
   * @param {{ code?: string, details?: unknown, data?: unknown, offline?: boolean }} [opts]
   */
  constructor(status, message, opts = {}) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = opts.code || (status === 0 ? 'OFFLINE' : `HTTP_${status}`);
    this.details = opts.details ?? null;
    this.data = opts.data ?? null;
    this.offline = Boolean(opts.offline);
  }
}

/**
 * Builds a query string from an object, omitting undefined/null/empty entries.
 * @param {Record<string, unknown>} [params]
 */
function buildQueryString(params) {
  if (!params) return '';
  const usp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === '') continue;
    usp.set(k, String(v));
  }
  const qs = usp.toString();
  return qs ? `?${qs}` : '';
}

/**
 * Core request wrapper using Fetch API with Better Auth session cookies (`credentials: 'include'`).
 * @param {string} endpoint
 * @param {{ method?: string, params?: Record<string, unknown>, body?: unknown, headers?: Record<string, string>, signal?: AbortSignal, timeoutMs?: number }} [opts]
 */
export async function httpRequest(endpoint, opts = {}) {
  const {
    method = 'GET',
    params,
    body,
    headers: customHeaders = {},
    signal,
    timeoutMs = 10000,
  } = opts;

  const url = `${endpoint}${buildQueryString(params)}`;
  const headers = { ...customHeaders };
  let serializedBody = body;

  if (body !== undefined && body !== null && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
    serializedBody = typeof body === 'string' ? body : JSON.stringify(body);
  }

  let res;
  try {
    res = await fetch(url, {
      method,
      credentials: 'include',
      headers,
      body: serializedBody,
      signal: signal || AbortSignal.timeout(timeoutMs),
    });
  } catch (err) {
    if (err?.name === 'AbortError' && signal?.aborted) {
      throw err;
    }
    throw new ApiClientError(0, err?.message || 'Tidak dapat terhubung ke server.', {
      code: 'OFFLINE',
      offline: true,
    });
  }

  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await res.json().catch(() => null)
    : await res.text();

  if (!res.ok) {
    const message =
      (data && typeof data === 'object' && (data.error || data.message)) ||
      `Permintaan gagal (HTTP ${res.status})`;
    throw new ApiClientError(res.status, message, {
      code: data && typeof data === 'object' ? data.code : undefined,
      details: data && typeof data === 'object' ? data.details : undefined,
      data,
    });
  }

  return data;
}

export const http = {
  get: (url, opts) => httpRequest(url, { ...opts, method: 'GET' }),
  post: (url, body, opts) => httpRequest(url, { ...opts, method: 'POST', body }),
  put: (url, body, opts) => httpRequest(url, { ...opts, method: 'PUT', body }),
  patch: (url, body, opts) => httpRequest(url, { ...opts, method: 'PATCH', body }),
  delete: (url, opts) => httpRequest(url, { ...opts, method: 'DELETE' }),
};
