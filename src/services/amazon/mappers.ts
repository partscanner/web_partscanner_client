import { AmazonProduct } from './types';

export function convertAmazonToSearchResult(product: AmazonProduct): any {
  // Calcular descuento si hay precio original
  let discount: number | undefined;
  if (product.product_original_price && product.product_price) {
    const originalPrice = parseFloat(product.product_original_price.replace(/[^0-9.]/g, ''));
    const currentPrice = parseFloat(product.product_price.replace(/[^0-9.]/g, ''));
    if (originalPrice > currentPrice) {
      discount = Math.round(((originalPrice - currentPrice) / originalPrice) * 100);
    }
  }

  return {
    id: `amazon-${product.asin}`,
    title: product.product_title,
    partNumber: product.asin,
    price: parseFloat(product.product_price?.replace(/[^0-9.]/g, '') || '0'),
    originalPrice: product.product_original_price
      ? parseFloat(product.product_original_price.replace(/[^0-9.]/g, ''))
      : undefined,
    platform: 'Amazon',
    image: product.product_photo,
    rating: parseFloat(product.product_star_rating || '0'),
    availability: product.is_prime ? 'Prime - משלוח מהיר' : 'זמין להזמנה',
    description: product.product_title,
    supplierName: 'Amazon',
    supplierPhone: '+1-206-266-1000',
    condition: 'חדש',
    warrantyMonths: 12,
    deliveryTime: product.is_prime ? '1-2 ימי עסקים' : '5-10 ימי עסקים',
    location: 'ארה"ב',
    inStock: true,
    discount,
    url: product.product_url,
    additionalInfo: {
      isPrime: product.is_prime,
      isAmazonChoice: product.is_amazon_choice,
      isBestSeller: product.is_best_seller,
      numRatings: product.product_num_ratings,
      climatePledgeFriendly: product.climate_pledge_friendly,
    },
  };
}
