// Marketplace item exactly as returned by backend
export interface MarketplaceItem {
  url: string; // required for navigation
  title: string; // may include HTML entities like &amp;
  titleHebrew?: string; // Hebrew translation of the product title
  image?: string; // optional image URL
  price: string; // formatted price string like "US$ 26-99" or "$139.99"
  priceILS?: number; // Price converted to Israeli shekels (ILS)
  currency: string; // ISO currency code
  id?: string | null; // optional item ID for analytics
  source: 'amazon' | 'ebay' | 'temu' | 'aliexpress' | 'madeinchina'; // provider key
  shippingStatus?: string; // e.g., "Ships to Israel", "Fast delivery"
  deliveryPhrase?: string; // e.g., "Arrives by Tue, Nov 5"
  shippingPriceUSD?: number | string;
  deliveryPriceUSD?: number | string;
  shippingPrice?: number | string; // fallback if API sends non-USD
  deliveryPrice?: number | string; // fallback if API sends non-USD
  condition?: string | null; // Product condition (e.g., "new", "used", "refurbished")
}

// Vehicle parts breakdown from backend
export interface VehicleParts {
  maker: string;
  model: string;
  year: string;
  submodel?: string;
  engineName?: string;
  userQuery: string; // exact query used by backend (may be "misspelled" like "breaks")
}

// Complete backend response format
export interface MarketplaceSearchResponse {
  cleanSearch: string; // final ASCII space-separated string
  parts: VehicleParts; // vehicle and query breakdown
  translated: string; // translated query
  results: {
    amazon: MarketplaceItem[];
    ebay: MarketplaceItem[];
    temu: MarketplaceItem[];
    aliexpress: MarketplaceItem[];
    madeinchina: MarketplaceItem[];
  };
  errors?: { // optional error messages per provider
    [provider: string]: string;
  };
  reqId: string; // required for analytics
}

// Legacy interface for backward compatibility (deprecated)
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
