// src/services/amazon/client.ts
import { AmazonSearchResponse, AmazonProduct } from './types';
import { logAmazon } from './logger';
import { fetchWithBackoff } from '../../utils/backoffFetch';
import { MemoCache } from '../../utils/memoCache';

// 1) Preferimos un proxy dedicado si está definido
const AMAZON_PROXY_ENV = (import.meta.env.VITE_AMAZON_PROXY_URL || '').replace(/\/+$/, '');
// 2) Si no, usamos API_BASE_URL y colgamos /api/amazon
const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');
const FRONT_API_BASE = AMAZON_PROXY_ENV || (API_BASE ? `${API_BASE}/api/amazon` : '/api/amazon');

// cache de 2 minutos para búsquedas idénticas
const searchCache = new MemoCache<AmazonProduct[]>(120_000);
// cache de 5 minutos para detalles
const detailsCache = new MemoCache<any>(300_000);

function buildQueryParams(params: Record<string, string>) {
  return new URLSearchParams(params).toString();
}

async function parseJsonSafe<T = any>(res: Response): Promise<T | null> {
  try {
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function amazonSearchProducts(
  query: string,
  country: string = 'US',
  page: number = 1
): Promise<AmazonProduct[]> {
  try {
    const cacheKey = `${country}|${page}|${query}`;
    const cached = searchCache.get(cacheKey);
    if (cached) return cached;

    const qs = buildQueryParams({
      query,
      page: String(page),
      country,
      sort_by: 'RELEVANCE',
      product_condition: 'ALL',
    });

    const url = `${FRONT_API_BASE}/search?${qs}`;
    const res = await fetchWithBackoff(
      url,
      {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          'Accept-Language': 'en-US,en;q=0.9',
        },
      },
      { maxRetries: 3, baseDelayMs: 700, timeoutMs: 25_000 }
    );

    if (!res.ok) {
      const text = await res.text().catch(() => '');
      logAmazon('error', `Backend /amazon/search error: ${res.status} ${res.statusText}`, {
        text,
        query,
        country,
        page,
        url,
      });
      throw new Error(`Backend Amazon search error: ${res.status} ${res.statusText} ${text}`);
    }

    const data = (await parseJsonSafe<AmazonSearchResponse>(res)) || ({} as AmazonSearchResponse);
    const products = data?.status === 'OK' && data?.data?.products ? data.data.products : [];
    searchCache.set(cacheKey, products);
    return products;
  } catch (err) {
    console.error('Error searching Amazon products (frontend->backend):', err);
    logAmazon('error', 'Error searching Amazon products (frontend->backend)', {
      err,
      query,
      country,
      page,
      base: FRONT_API_BASE,
    });
    return [];
  }
}

export async function amazonGetProductDetails(
  asin: string,
  country: string = 'US'
): Promise<AmazonProduct | null> {
  try {
    const cacheKey = `${country}|${asin}`;
    const cached = detailsCache.get(cacheKey);
    if (cached) return cached;

    const qs = buildQueryParams({ asin, country });
    const url = `${FRONT_API_BASE}/details?${qs}`;

    const res = await fetchWithBackoff(
      url,
      {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          'Accept-Language': 'en-US,en;q=0.9',
        },
      },
      { maxRetries: 2, baseDelayMs: 700, timeoutMs: 20_000 }
    );

    if (!res.ok) {
      const text = await res.text().catch(() => '');
      logAmazon('error', `Backend /amazon/details error: ${res.status} ${res.statusText}`, {
        text,
        asin,
        country,
        url,
      });
      throw new Error(`Backend Amazon details error: ${res.status} ${res.statusText} ${text}`);
    }

    const data = (await parseJsonSafe<any>(res)) || {};
    // tu backend típicamente devuelve { status, data: {...} } o directamente {...}
    const result = data?.data ?? data ?? null;
    if (result) detailsCache.set(cacheKey, result);
    return result;
  } catch (err) {
    console.error('Error getting Amazon product details (frontend->backend):', err);
    logAmazon('error', 'Error getting Amazon product details (frontend->backend)', {
      err,
      asin,
      country,
      base: FRONT_API_BASE,
    });
    return null;
  }
}

export async function amazonHealthCheck(): Promise<boolean> {
  try {
    const url = `${FRONT_API_BASE}/health`;
    const res = await fetchWithBackoff(
      url,
      { method: 'GET', headers: { Accept: 'application/json' } },
      { maxRetries: 1, baseDelayMs: 500, timeoutMs: 10_000 }
    );
    return res.ok;
  } catch (err) {
    console.error('Amazon API health check (frontend->backend) failed:', err);
    logAmazon('error', 'Amazon API health check (frontend->backend) failed', {
      err,
      base: FRONT_API_BASE,
    });
    return false;
  }
}
