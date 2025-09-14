// src/services/ebay/mappers.ts
import { EbayProduct } from './types';
import { PlatformSearchResult } from '../../services/platform-search/types';
// import type { PlatformSearchResult } from '../platformSearchService';

export function convertEbayToSearchResult(p: EbayProduct): PlatformSearchResult {
  const priceNum = p.price ? parseFloat(String(p.price).replace(/[^0-9.]/g, '')) : 0;
  const origNum  = p.original_price ? parseFloat(String(p.original_price).replace(/[^0-9.]/g, '')) : undefined;
  const discount = (origNum && priceNum && origNum > priceNum)
    ? Math.round(((origNum - priceNum) / origNum) * 100)
    : undefined;

  return {
    id: `ebay-${p.item_id || p.id || crypto.randomUUID()}`,
    title: p.title,
    partNumber: String(p.item_id || p.id || 'N/A'),
    price: priceNum,
    platform: 'eBay',
    image: p.image,
    rating: Number(p.rating || 0),
    availability: p.shipping || 'Available',
    description: p.title,
    supplierName: p.seller || 'eBay Seller',
    supplierPhone: '—',
    condition: p.condition || 'Used/Refurb/New',
    warrantyMonths: 12,
    deliveryTime: p.shipping || 'Varies',
    location: 'Global',
    inStock: true,
    originalPrice: origNum,
    discount,
    url: p.url,
  };
}
