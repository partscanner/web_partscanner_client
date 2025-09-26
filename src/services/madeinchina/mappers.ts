import { MadeInChinaProduct } from './types';
import { PlatformSearchResult } from '../platform-search/types';

export function convertMadeInChinaToSearchResult(product: MadeInChinaProduct): PlatformSearchResult {
    // Identity mapper since backend already returns unified DTO
    return {
        title: product.title,
        priceValue: product.priceValue,
        currency: product.currency || 'USD',
        image: product.image,
        link: product.url || product.link, // Prefer URL over link for navigation
        source: 'madeinchina',
        priceDisplay: product.priceDisplay,
        sellerName: product.sellerName || 'Made-in-China.com',
        sellerRating: product.sellerRating,
        condition: product.condition || 'new',
        shippingCost: product.shippingCost,
        deliveryEstimate: product.deliveryEstimate || '10-20 business days',
        isMatch: product.isMatch,
        confidence: product.confidence,
        matchedOEM: product.matchedOEM,
    };
}
