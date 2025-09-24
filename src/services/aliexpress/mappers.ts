import { AliExpressProduct } from './types';
import { PlatformSearchResult } from '../platform-search/types';

export function convertAliExpressToSearchResult(product: AliExpressProduct): PlatformSearchResult {
    // Identity mapper since backend already returns unified DTO
    return {
        title: product.title,
        priceValue: product.priceValue,
        currency: product.currency || 'USD',
        image: product.image,
        link: product.link,
        source: 'aliexpress',
        priceDisplay: product.priceDisplay,
        sellerName: product.sellerName || 'AliExpress',
        sellerRating: product.sellerRating,
        condition: product.condition || 'new',
        shippingCost: product.shippingCost,
        deliveryEstimate: product.deliveryEstimate || '7-15 business days',
        isMatch: product.isMatch,
        confidence: product.confidence,
        matchedOEM: product.matchedOEM,
    };
}
