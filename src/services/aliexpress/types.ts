// AliExpress-specific types (minimal since backend returns unified DTO)
export interface AliExpressProduct {
    title: string | null;
    priceValue: number | null;
    currency: string | null;
    image: string | null;
    link: string | null;
    priceDisplay: string | null;
    sellerName: string | null;
    sellerRating: number | null;
    condition: string | null;
    shippingCost: number | null;
    deliveryEstimate: string | null;
    isMatch: boolean | null;
    confidence: number | null;
    matchedOEM: string | null;
}

export interface AliExpressSearchResponse {
    status: string;
    data?: {
        products: AliExpressProduct[];
    };
}
