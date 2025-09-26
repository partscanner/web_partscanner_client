// src/services/madeinchina/client.ts
import { MadeInChinaSearchResponse, MadeInChinaProduct } from './types';
import { fetchWithBackoff } from '../../utils/backoffFetch';
import { MemoCache } from '../../utils/memoCache';
import { ENV } from '../../config/env';
import { createLogger } from '../../utils/log';

// Use centralized environment configuration for API base URL
const FRONT_API_BASE = `${ENV.apiBase}/api/madeinchina`;

// Create component-specific logger
const log = createLogger('MadeInChinaClient');

// Cache de 2 minutos para búsquedas idénticas
const searchCache = new MemoCache<MadeInChinaProduct[]>(120_000);
// Cache de 5 minutos para detalles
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

export async function madeInChinaSearchProducts(
    query: string,
    options: {
        page?: number;
        country?: string;
        // Vehicle context for vetting
        make?: string;
        model?: string;
        year?: string;
        engine?: string;
        vin?: string;
        oemNumbers?: string[];
    } = {}
): Promise<MadeInChinaProduct[]> {
    try {
        const { page = 1, country = 'US', make, model, year, engine, vin, oemNumbers } = options;
        const cacheKey = `${page}|${query}|${country}|${make}|${model}|${year}`;
        const cached = searchCache.get(cacheKey);
        if (cached) return cached;

        const params: Record<string, string> = {
            searchClean: query,
            page: String(page),
            country,
        };

        // Add vehicle context for AI vetting if available (VIN excluded for privacy)
        if (make) params.make = make;
        if (model) params.model = model;
        if (year) params.year = year;
        if (engine) params.engine = engine;
        // VIN is NOT sent to marketplace endpoints for privacy

        const qs = buildQueryParams(params);

        // Add OEM numbers for matching
        let queryString = qs;
        if (oemNumbers && oemNumbers.length > 0) {
            const oemParams = oemNumbers.map(oem => `oemNumbers[]=${encodeURIComponent(oem)}`).join('&');
            queryString += qs ? `&${oemParams}` : oemParams;
        }

        const url = `${FRONT_API_BASE}/search?${queryString}`;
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
            log.error('Backend /madeinchina/search error', {
                status: res.status,
                statusText: res.statusText,
                text,
                query,
                country,
                page,
                url,
            });
            throw new Error(`Backend MadeInChina search error: ${res.status} ${res.statusText} ${text}`);
        }

        const data = (await parseJsonSafe<MadeInChinaSearchResponse>(res)) || ({} as MadeInChinaSearchResponse);
        const products = data?.status === 'OK' && data?.data?.products ? data.data.products : [];
        searchCache.set(cacheKey, products);
        return products;
    } catch (err) {
        console.error('Error searching MadeInChina products (frontend->backend):', err);
        log.error('Error searching MadeInChina products (frontend->backend)', {
            err,
            query,
            options,
            base: FRONT_API_BASE,
        });
        return [];
    }
}

export async function madeInChinaGetProductDetails(
    productId: string,
    country: string = 'US'
): Promise<MadeInChinaProduct | null> {
    try {
        const cacheKey = `${country}|${productId}`;
        const cached = detailsCache.get(cacheKey);
        if (cached) return cached;

        const qs = buildQueryParams({ productId, country });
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
            log.error('Backend /madeinchina/details error', {
                status: res.status,
                statusText: res.statusText,
                text,
                productId,
                country,
                url,
            });
            throw new Error(`Backend MadeInChina details error: ${res.status} ${res.statusText} ${text}`);
        }

        const data = (await parseJsonSafe<any>(res)) || {};
        // Backend typically returns { status, data: {...} } or directly {...}
        const result = data?.data ?? data ?? null;
        if (result) detailsCache.set(cacheKey, result);
        return result;
    } catch (err) {
        console.error('Error getting MadeInChina product details (frontend->backend):', err);
        log.error('Error getting MadeInChina product details (frontend->backend)', {
            err,
            productId,
            country,
            base: FRONT_API_BASE,
        });
        return null;
    }
}

export async function madeInChinaHealthCheck(): Promise<boolean> {
    try {
        const url = `${FRONT_API_BASE}/health`;
        const res = await fetchWithBackoff(
            url,
            { method: 'GET', headers: { Accept: 'application/json' } },
            { maxRetries: 1, baseDelayMs: 500, timeoutMs: 10_000 }
        );
        return res.ok;
    } catch (err) {
        console.error('MadeInChina API health check (frontend->backend) failed:', err);
        log.error('MadeInChina API health check (frontend->backend) failed', {
            err,
            base: FRONT_API_BASE,
        });
        return false;
    }
}
