// Tipos base de la API de Amazon (RapidAPI)

export interface AmazonProduct {
  asin: string;
  product_title: string;
  product_price: string;
  product_original_price?: string;
  currency: string;
  product_star_rating: string;
  product_num_ratings: number;
  product_url: string;
  product_photo: string;
  product_num_offers?: number;
  product_minimum_offer_price?: string;
  is_best_seller: boolean;
  is_amazon_choice: boolean;
  is_prime: boolean;
  climate_pledge_friendly: boolean;
  sales_volume?: string;
  delivery?: string;
  has_variations: boolean;
}

export interface AmazonSearchResponse {
  status: string;
  request_id: string;
  data: {
    products: AmazonProduct[];
    total_products: number;
    country: string;
    domain: string;
  };
}
