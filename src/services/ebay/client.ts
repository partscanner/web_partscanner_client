// src/services/ebay/client.ts
import { EbaySearchResponse, EbayProduct } from './types';
import { fetchWithBackoff } from '../../utils/backoffFetch';
import { MemoCache } from '../../utils/memoCache';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');
const FRONT_API = API_BASE ? `${API_BASE}/api` : '/api';

const searchCache = new MemoCache<EbayProduct[]>(120_000);
const detailsCache = new MemoCache<any>(300_000);

export async function ebaySearchProducts(query: string, page = 1): Promise<EbayProduct[]> {
  const cacheKey = `${page}|${query}`;
  const cached = searchCache.get(cacheKey);
  if (cached) return cached;

  const params = new URLSearchParams({ query, page: String(page) });
  const url = `${FRONT_API}/ebay/search?${params.toString()}`;

  const res = await fetchWithBackoff(url, { method: 'GET', headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error(`Backend eBay search error: ${res.status}`);

  const data: EbaySearchResponse = await res.json();
  const items = data?.data?.items || data.items || data.products || [];
  searchCache.set(cacheKey, items as EbayProduct[]);
  return items as EbayProduct[];
}

export async function ebayGetProductDetails(params: Record<string, string>): Promise<any | null> {
  const qs = new URLSearchParams(params).toString();
  const cacheKey = qs;
  const cached = detailsCache.get(cacheKey);
  if (cached) return cached;

  const url = `${FRONT_API}/ebay/details?${qs}`;
  const res = await fetchWithBackoff(url, { method: 'GET', headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error(`Backend eBay details error: ${res.status}`);

  const data = await res.json();
  detailsCache.set(cacheKey, data);
  return data;
}
