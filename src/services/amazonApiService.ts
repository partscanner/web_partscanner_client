// // src/services/amazon/AmazonApiService.ts
// import { AmazonProduct } from './amazon/types.ts';
// import {
//   amazonSearchProducts,
//   amazonGetProductDetails,
// } from './amazon/client';
// import {
//   convertAmazonToSearchResult
// } from './amazon/mappers';
// import {   filterCarPartsProducts } from './amazon/filters';
// import { buildCarPartsQuery } from './amazon/queries';
// import { amazonHealthCheck } from './amazon/client';
// import { buildEnglishAmazonQuery } from './amazon/helpers';

// // Logger global opcional (inyectable desde la UI)
// let globalAddLog:
//   | ((type: any, message: string, platform?: string, data?: any) => void)
//   | null = null;

// export const setAmazonDebugLogger = (
//   addLog: (type: any, message: string, platform?: string, data?: any) => void
// ) => {
//   globalAddLog = addLog;
// };

// export class AmazonApiService {
//   /**
//    * Búsqueda cruda en Amazon (sin enriquecimiento)
//    */
//   static async searchProducts(
//     query: string,
//     country: string = 'US',
//     page: number = 1
//   ): Promise<AmazonProduct[]> {
//     try {
//       const products = await amazonSearchProducts({ query, country, page });
//       return products ?? [];
//     } catch (err) {
//       console.error('Error searching Amazon products:', err);
//       return [];
//     }
//   }

//   /**
//    * Búsqueda de *car parts* con query enriquecida (vehículo + traducción)
//    */
//   // imports necesarios arriba del archivo:

// // si tu logger está en otro archivo, mantené tu import/uso de globalAddLog como ya lo tenés

// static async searchCarParts(
//   partName: string,
//   vehicleInfo?: any,
//   country: string = 'US'
// ): Promise<AmazonProduct[]> {
//   try {
//     // 1) construir query en inglés: "ALFA ROMEO 159 939A5000 2009 brakes"
//     const searchQuery = buildEnglishAmazonQuery(partName, vehicleInfo);

//     // 2) log (opcional)
//     globalAddLog?.('api', `Amazon search query: "${searchQuery}"`, 'amazon', {
//       originalPartName: partName,
//       vehicleInfo,
//     });

//     // 3) llamar al buscador con backoff/caché que ya tenés en this.searchProducts
//     const products = await this.searchProducts(searchQuery, country);

//     // 4) filtrar a solo piezas de automoción relevantes
//     return filterCarPartsProducts(products, partName);
//   } catch (err) {
//     console.error('Error searching car parts on Amazon:', err);
//     return [];
//   }
// }


//   /**
//    * Detalle de producto por ASIN
//    */
//   static async getProductDetails(
//     asin: string,
//     country: string = 'US'
//   ): Promise<AmazonProduct | null> {
//     try {
//       const product = await amazonGetProductDetails({ asin, country });
//       return product ?? null;
//     } catch (err) {
//       console.error('Error getting Amazon product details:', err);
//       return null;
//     }
//   }

//   /**
//    * Adaptador a tu modelo de resultados de la plataforma
//    */
//   static convertToSearchResult(product: AmazonProduct) {
//     return convertAmazonToSearchResult(product);
//   }

//   /**
//    * Healthcheck simple del endpoint
//    */
//   static async checkServiceHealth(): Promise<boolean> {
//     try {
//       return await amazonHealthcheck();
//     } catch (err) {
//       console.error('Amazon API health check failed:', err);
//       return false;
//     }
//   }
// }

// export default AmazonApiService;
