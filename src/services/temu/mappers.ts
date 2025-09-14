// src/services/temu/mappers.ts
import { TemuProduct } from './types';
import type { PlatformSearchResult } from '../platformSearchService';

export function convertTemuToSearchResult(p: TemuProduct): PlatformSearchResult {
  const priceNum = p.price ? parseFloat(String(p.price).replace(/[^0-9.]/g, '')) : 0;
  const origNum  = p.original_price ? parseFloat(String(p.original_price).replace(/[^0-9.]/g, '')) : undefined;
  const discount = (origNum && priceNum && origNum > priceNum)
    ? Math.round(((origNum - priceNum) / origNum) * 100)
    : undefined;

  return {
    id: `temu-${p.product_id || crypto.randomUUID()}`,
    title: p.title,
    partNumber: String(p.product_id || 'N/A'),
    price: priceNum,
    platform: 'Temu',
    image: p.image,
    rating: Number(p.rating || 0),
    availability: p.shipping || 'Available',
    description: p.title,
    supplierName: p.seller || 'Temu Seller',
    supplierPhone: '—',
    condition: 'New',
    warrantyMonths: 6,
    deliveryTime: p.shipping || 'Varies',
    location: 'Global',
    inStock: true,
    originalPrice: origNum,
    discount,
    url: p.url,
  };
}
