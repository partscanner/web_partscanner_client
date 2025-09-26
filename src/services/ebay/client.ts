// src/services/ebay/client.ts
import { PlatformSearchResult } from '../platform-search/types';
import { fetchWithBackoff } from '../../utils/backoffFetch';
import { MemoCache } from '../../utils/memoCache';
import { env } from '../../config/env';

// Use centralized environment configuration
const FRONT_API = env.API_BASE_URL;

const searchCache = new MemoCache<PlatformSearchResult[]>(120_000);

export async function ebaySearchProducts(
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
): Promise<PlatformSearchResult[]> {
  const { page = 1, country = 'US', make, model, year, engine, vin, oemNumbers } = options;
  const cacheKey = `${page}|${query}|${country}|${make}|${model}|${year}`;
  const cached = searchCache.get(cacheKey);
  if (cached) return cached;

  const params = new URLSearchParams({
    searchClean: query,
    page: String(page),
    country
  });

  // Add vehicle context for AI vetting if available (VIN excluded for privacy)
  if (make) params.set('make', make);
  if (model) params.set('model', model);
  if (year) params.set('year', year);
  if (engine) params.set('engine', engine);
  // VIN is NOT sent to marketplace endpoints for privacy

  // Add OEM numbers for matching
  if (oemNumbers && oemNumbers.length > 0) {
    oemNumbers.forEach(oem => params.append('oemNumbers[]', oem));
  }

  const url = `${FRONT_API}/ebay/search?${params.toString()}`;

  const res = await fetchWithBackoff(
    url,
    { method: 'GET', headers: { Accept: 'application/json' } },
    { maxRetries: 3, baseDelayMs: 700, timeoutMs: 25_000 }
  );

  if (!res.ok) {
    throw new Error(`Backend eBay search error: ${res.status} ${res.statusText}`);
  }

  const data: PlatformSearchResult[] = await res.json();
  const results = Array.isArray(data) ? data : [];

  // Ensure all results have source field set correctly
  const normalizedResults = results.map(item => ({
    ...item,
    source: 'ebay'
  }));

  searchCache.set(cacheKey, normalizedResults);
  return normalizedResults;
}
