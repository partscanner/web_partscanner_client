// src/services/temu/client.ts
import { TemuSearchResponse, TemuProduct } from './types';
import { fetchWithBackoff } from '../../utils/backoffFetch';
import { MemoCache } from '../../utils/memoCache';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');
const FRONT_API = API_BASE ? `${API_BASE}/api` : '/api';

const searchCache = new MemoCache<TemuProduct[]>(120_000);
const detailsCache = new MemoCache<any>(300_000);

export async function temuSearchProducts(query: string, page = 1): Promise<TemuProduct[]> {
  const cacheKey = `${page}|${query}`;
  const cached = searchCache.get(cacheKey);
  if (cached) return cached;

  const params = new URLSearchParams({ query, page: String(page) });
  const url = `${FRONT_API}/temu/search?${params.toString()}`;

  const res = await fetchWithBackoff(url, { method: 'GET', headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error(`Backend Temu search error: ${res.status}`);

  const data: TemuSearchResponse = await res.json();
  const products = data?.data?.products || data.products || [];
  searchCache.set(cacheKey, products as TemuProduct[]);
  return products as TemuProduct[];
}

export async function temuGetProductDetails(params: Record<string, string>): Promise<any | null> {
  const qs = new URLSearchParams(params).toString();
  const cacheKey = qs;
  const cached = detailsCache.get(cacheKey);
  if (cached) return cached;

  const url = `${FRONT_API}/temu/details?${qs}`;
  const res = await fetchWithBackoff(url, { method: 'GET', headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error(`Backend Temu details error: ${res.status}`);

  const data = await res.json();
  detailsCache.set(cacheKey, data);
  return data;
}
