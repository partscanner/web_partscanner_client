// Unified marketplace DTO that matches backend contract exactly
export interface PlatformSearchResult {
  title: string | null;
  priceValue: number | null;
  currency: string | null;
  image: string | null;
  link: string | null;
  source: string; // Provider name (amazon/ebay/temu)
  priceDisplay: string | null;
  sellerName: string | null;
  sellerRating: number | null;
  condition: string | null;
  shippingCost: number | null;
  deliveryEstimate: string | null;
  isMatch: boolean | null; // AI vetting result
  confidence: number | null; // Match confidence (0.00-1.00)
  matchedOEM: string | null; // OEM found in title/description
  additionalInfo?: {
    oemPartNumber?: string | null;
    oemConfidence?: number;
    searchMethod?: string;
    originalQuery?: string;
    oemOptional?: boolean; // Flag indicating fallback search was used
    [key: string]: any; // Allow other metadata
  };
}

export interface Platform {
  id: string;           // ej: "amazon"
  name: string;         // ej: "Amazon"
  logo: string;         // emoji/short
  description: string;
  baseUrl: string;
  isActive: boolean;
  searchDelay: number;  // simular tiempos distintos
}
