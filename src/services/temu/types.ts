// src/services/temu/types.ts
export interface TemuProduct {
  product_id?: string;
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
}

export interface TemuSearchResponse {
  status?: string;
  data?: {
    products?: TemuProduct[];
    total?: number;
  };
  products?: TemuProduct[];
  total?: number;
}
