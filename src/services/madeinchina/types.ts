// Made-in-China-specific types (minimal since backend returns unified DTO)
export interface MadeInChinaProduct {
  title: string | null;
  priceValue: number | null;
  currency: string | null;
  image: string | null;
  link: string | null;
  url: string | null; // Product URL for navigation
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

export interface MadeInChinaSearchResponse {
  status: string;
  data?: {
    products: MadeInChinaProduct[];
  };
}
