import { AmazonProduct } from './types';
import { PlatformSearchResult } from '../platform-search/types';

export function convertAmazonToSearchResult(product: AmazonProduct): PlatformSearchResult {
  const priceValue = product.product_price
    ? parseFloat(product.product_price.replace(/[^0-9.]/g, ''))
    : null;

  return {
    title: product.product_title || null,
    priceValue,
    currency: 'USD',
    image: product.product_photo || null,
    link: product.product_url || null,
    source: 'amazon',
    priceDisplay: product.product_price || null,
    sellerName: 'Amazon',
    sellerRating: product.product_star_rating
      ? parseFloat(product.product_star_rating)
      : null,
    condition: 'new',
    shippingCost: product.is_prime ? 0 : null, // Prime shipping is free
    deliveryEstimate: product.is_prime ? '1-2 business days' : '5-10 business days',
    isMatch: null, // Will be set by backend vetting if enabled
    confidence: null, // Will be set by backend vetting if enabled
    matchedOEM: null, // Will be set by backend vetting if enabled
  };
}
