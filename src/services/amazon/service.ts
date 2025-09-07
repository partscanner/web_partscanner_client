// src/services/amazon/service.ts
import { AmazonProduct } from './types';
import { logAmazon, setAmazonDebugLogger } from './logger';
import { amazonGetProductDetails, amazonHealthCheck, amazonSearchProducts } from './client';
import { filterCarPartsProducts } from './filters';
import { convertAmazonToSearchResult } from './mappers';
import { buildEnglishAmazonQuery } from './helpers';

export class AmazonApiService {
  // Reexpone el setter del logger
  static setDebugLogger = setAmazonDebugLogger;

  static async searchProducts(
    query: string,
    country: string = 'US',
    page: number = 1
  ): Promise<AmazonProduct[]> {
    return amazonSearchProducts(query, country, page);
  }

  /** Búsqueda de piezas: SIEMPRE construir query 100% en inglés */
  static async searchCarParts(
    partName: string,
    vehicleInfo?: any,
    country: string = 'US'
  ): Promise<AmazonProduct[]> {
    try {
      // 👇 ESTA es la clave: solo usamos la query en inglés
      const searchQuery = buildEnglishAmazonQuery(partName, vehicleInfo);

      // log para verificar exactamente lo que sale
      logAmazon('api', `Amazon search query: "${searchQuery}"`, {
        originalPartName: partName,
        vehicleInfo,
      });

      const products = await amazonSearchProducts(searchQuery, country);
      return filterCarPartsProducts(products, partName);
    } catch (err) {
      console.error('Error searching car parts on Amazon:', err);
      logAmazon('error', 'Error searching car parts on Amazon', { err, partName, vehicleInfo, country });
      return [];
    }
  }

  static async getProductDetails(asin: string, country: string = 'US') {
    return amazonGetProductDetails(asin, country);
  }

  static convertToSearchResult(product: AmazonProduct) {
    return convertAmazonToSearchResult(product);
  }

  static async checkServiceHealth(): Promise<boolean> {
    return amazonHealthCheck();
  }
}
