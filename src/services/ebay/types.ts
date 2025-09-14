// src/services/ebay/types.ts
export interface EbayProduct {
  id?: string;               // algunos scrapers lo llaman "item_id"
  item_id?: string;
  title: string;
  price?: string;
  original_price?: string;
  currency?: string;
  rating?: string | number;
  ratings_count?: number;
  url: string;
  image: string;
  shipping?: string;
  seller?: string;
  condition?: string;
}

export interface EbaySearchResponse {
  status?: string; // opcional por proveedor
  data?: {
    items?: EbayProduct[];
    total?: number;
  };
  // algunos proveedores devuelven { products: [...] }
  products?: EbayProduct[];
  items?: EbayProduct[];
  total?: number;
}
