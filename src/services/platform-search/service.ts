// Servicios de plataformas
import { AmazonApiService, setAmazonDebugLogger } from '../amazon';
import { AliExpressApiService } from '../aliexpress';
import { findOEMWithRetry } from '../oem/service';

// Infra de plataformas
import { getPlatforms } from './platforms';
import {
  buildEnhancedQuery,
  buildFallbackQuery,
  getBaseResultsForQuery,
  platformizeResults,
  getVehicleImage,
} from './helpers';
import { buildCleanEnglishQuery } from '../../utils/searchHygiene';
import { searchDebugLogger } from '../../utils/searchDebug';

import type { Platform, PlatformSearchResult } from './types';


// Logger global inyectable desde la UI
let globalAddLog: ((type: any, message: string, platform?: string, data?: any) => void) | null = null;

export const setPlatformDebugLogger = (
  addLog: (type: any, message: string, platform?: string, data?: any) => void
) => {
  globalAddLog = addLog;
  setAmazonDebugLogger(addLog);
};

export class PlatformSearchService {
  private static platforms: Platform[] = getPlatforms();

  static getPlatforms(): Platform[] {
    return this.platforms;
  }

  /**
   * Búsqueda “normal” por plataforma (sin OEM).
   */
  static async searchInPlatform(
    platformId: string,
    query: string,
    vehicleInfo?: any
  ): Promise<PlatformSearchResult[]> {
    if (!query?.trim()) return [];

    const platform = this.platforms.find((p) => p.id === platformId);
    if (!platform) return [];

    // AMAZON: API real
    if (platformId === 'amazon') {
      const results = await this.searchRealAmazon(query, vehicleInfo);

      if (results.length === 0 && vehicleInfo) {
        globalAddLog?.('api', 'Amazon: No results, trying fallback with vehicle info', 'amazon', {
          originalQuery: query,
          vehicleInfo,
        });

        const fallbackQuery = buildFallbackQuery(query, vehicleInfo);
        await new Promise((r) => setTimeout(r, 3000));
        return await this.searchRealAmazon(fallbackQuery, vehicleInfo);
      }

      return results;
    }

    // ALIEXPRESS: API real
    if (platformId === 'aliexpress') {
      const results = await this.searchRealAliExpress(query, vehicleInfo);

      if (results.length === 0 && vehicleInfo) {
        globalAddLog?.('api', 'AliExpress: No results, trying fallback with vehicle info', 'aliexpress', {
          originalQuery: query,
          vehicleInfo,
        });

        const fallbackQuery = buildFallbackQuery(query, vehicleInfo);
        await new Promise((r) => setTimeout(r, 3000));
        return await this.searchRealAliExpress(fallbackQuery, vehicleInfo);
      }

      return results;
    }

    // EBAY / TEMU / otros (mock)
    const enhancedQuery = buildEnhancedQuery(query, vehicleInfo);
    await new Promise((r) => setTimeout(r, platform.searchDelay));

    const base = getBaseResultsForQuery(enhancedQuery, vehicleInfo);
    return platformizeResults(platform, base, enhancedQuery);
  }

  /**
   * Búsqueda con ayuda OEM.
   */
  static async searchWithOEMEnhancement(
    platformId: string,
    query: string,
    vehicleInfo?: any
  ): Promise<PlatformSearchResult[]> {
    if (!query?.trim()) return [];

    try {
      // Build clean English search query for better OEM results
      let searchQuery = buildCleanEnglishQuery(query, vehicleInfo, false); // Don't add 'genuine' for OEM search

      globalAddLog?.('debug', `Built clean search query: "${query}" → "${searchQuery}"`, 'oem-preprocessing', {
        originalQuery: query,
        cleanQuery: searchQuery,
        vehicleInfo
      });

      globalAddLog?.('oem', `מתחיל חיפוש מק\"ט OEM עבור: \"${searchQuery}\"`, 'chatgpt', {
        originalQuery: query,
        enhancedQuery: searchQuery,
        vehicleInfo,
      });

      // 🐛 DEBUG: Log vehicleInfo before building OEM request
      console.log('🔧 [PlatformSearchService] Building OEM request from vehicleInfo:', {
        model: vehicleInfo?.model || '',
        year: vehicleInfo?.year || '',
        manufacturer: vehicleInfo?.manufacturer,
        vin: vehicleInfo?.vin ? `${vehicleInfo.vin.substring(0, 4)}****` : 'undefined',
        engine: vehicleInfo?.engine || 'undefined'
      });

      const oemResult = await findOEMWithRetry({
        model: vehicleInfo?.model || '',
        subModel: undefined, // VehicleDTO doesn't have subModel field
        year: String(vehicleInfo?.year || ''), // Convert number to string
        manufacturer: vehicleInfo?.manufacturer,
        vin: vehicleInfo?.vin, // ✅ Fixed: was chassis_number
        engine: vehicleInfo?.engine // ✅ Fixed: was engine_volume
      }, query);

      // 2) OEM encontrado
      if (oemResult?.partNumber) {
        let oemResults: PlatformSearchResult[] = [];

        if (platformId === 'amazon') {
          oemResults = await this.searchRealAmazon(oemResult.partNumber, vehicleInfo);
        } else if (platformId === 'aliexpress') {
          oemResults = await this.searchRealAliExpress(oemResult.partNumber, vehicleInfo);
        } else {
          oemResults = await this.searchInPlatform(platformId, oemResult.partNumber, vehicleInfo);
        }

        if (oemResults.length > 0) {
          return oemResults.map((r) => ({
            ...r,
            additionalInfo: {
              ...(r.additionalInfo ?? {}),
              oemPartNumber: oemResult.partNumber,
              oemConfidence: oemResult.confidence,
              searchMethod: `ChatGPT OEM + ${platformId}`,
              originalQuery: searchQuery,
            },
          }));
        }

        await new Promise((r) => setTimeout(r, 3000));
      }

      // 3) cleanSearch válido
      if (oemResult?.cleanSearch && oemResult.cleanSearch.trim() !== query) {
        let cleanResults: PlatformSearchResult[] = [];

        if (platformId === 'amazon') {
          cleanResults = await this.searchRealAmazon(oemResult.cleanSearch, vehicleInfo);
        } else if (platformId === 'aliexpress') {
          cleanResults = await this.searchRealAliExpress(oemResult.cleanSearch, vehicleInfo);
        } else {
          cleanResults = await this.searchInPlatform(platformId, oemResult.cleanSearch, vehicleInfo);
        }

        if (cleanResults.length > 0) {
          return cleanResults.map((r) => ({
            ...r,
            additionalInfo: {
              ...(r.additionalInfo ?? {}),
              oemPartNumber: null,
              oemConfidence: oemResult.confidence,
              searchMethod: `ChatGPT cleanSearch + ${platformId}`,
              originalQuery: searchQuery,
            },
          }));
        }
      }

      // 4) No OEM partNumber → proceed with original query as fallback
      if (process.env.NODE_ENV !== 'production') {
        console.log('[Results] Proceeding without OEM; using fallback search with original query:', query);
      }

      let fallbackResults: PlatformSearchResult[] = [];

      // Use clean English query for fallback search
      const fallbackQuery = buildCleanEnglishQuery(query, vehicleInfo, true);

      if (platformId === 'amazon') {
        fallbackResults = await this.searchRealAmazon(fallbackQuery, vehicleInfo);
      } else if (platformId === 'aliexpress') {
        fallbackResults = await this.searchRealAliExpress(fallbackQuery, vehicleInfo);
      } else {
        fallbackResults = await this.searchInPlatform(platformId, fallbackQuery, vehicleInfo);
      }

      if (fallbackResults.length > 0) {
        return fallbackResults.map((r) => ({
          ...r,
          additionalInfo: {
            ...(r.additionalInfo ?? {}),
            oemPartNumber: null,
            oemConfidence: 0,
            searchMethod: `Fallback search + ${platformId}`,
            originalQuery: query,
            oemOptional: true, // Flag to indicate OEM was not found but search proceeded
          },
        }));
      }

      // Only throw error if fallback also returns no results
      throw new Error("NO_RESULTS_FOUND");

    } catch (error) {
      if (error instanceof Error && error.message === "NO_OEM_FOUND") {
        globalAddLog?.('error', 'Upss לא מצאתי את החלק המדויק, נסה להיות יותר ספציפי.', platformId);
        // Re-lanzamos para que el cliente lo capture y muestre popup
        throw error;
      }

      console.error('שגיאה בחיפוש משופר עם OEM:', error);
      globalAddLog?.(
        'error',
        `שגיאה בחיפוש OEM: ${error instanceof Error ? error.message : 'שגיאה לא ידועה'}`,
        platformId,
        error
      );

      return await this.searchInPlatform(platformId, query, vehicleInfo);
    }
  }

  private static async searchRealAmazon(
    query: string,
    vehicleInfo?: any
  ): Promise<PlatformSearchResult[]> {
    try {
      const products = await AmazonApiService.searchCarParts(query, vehicleInfo);
      if (!products?.length) return [];
      return products.map((p) => AmazonApiService.convertToSearchResult(p)).slice(0, 6);
    } catch (err) {
      console.error('Error searching real Amazon:', err);
      return [];
    }
  }

  private static async searchRealAliExpress(
    query: string,
    vehicleInfo?: any
  ): Promise<PlatformSearchResult[]> {
    try {
      const results = await AliExpressApiService.searchCarParts(query, vehicleInfo);
      if (!results?.length) return [];
      return results.slice(0, 6);
    } catch (err) {
      console.error('Error searching real AliExpress:', err);
      return [];
    }
  }

  static async searchAllPlatforms(
    selectedPlatformIds: string[],
    query: string,
    vehicleInfo?: any,
    onPlatformComplete?: (platformId: string, results: PlatformSearchResult[]) => void,
    useOEMEnhancement: boolean = false
  ): Promise<PlatformSearchResult[]> {
    if (!query?.trim() || !selectedPlatformIds?.length) return [];

    const all: PlatformSearchResult[] = [];

    for (let i = 0; i < selectedPlatformIds.length; i++) {
      const platformId = selectedPlatformIds[i];

      try {
        if (i > 0) await new Promise((r) => setTimeout(r, 1000));

        const results = useOEMEnhancement
          ? await this.searchWithOEMEnhancement(platformId, query, vehicleInfo)
          : await this.searchInPlatform(platformId, query, vehicleInfo);

        onPlatformComplete?.(platformId, results);
        all.push(...results);
      } catch (error) {
        // si vino de NO_OEM_FOUND → mandamos error vacío pero marcado
        if (error instanceof Error && error.message === "NO_OEM_FOUND") {
          onPlatformComplete?.(platformId, []);
          throw error; // importante: dejamos que la UI lo maneje
        }

        console.error(`Error searching in platform ${platformId}:`, error);
        onPlatformComplete?.(platformId, []);
      }
    }

    return all;
  }

  static getVehicleImageForDisplay(vehicleInfo: any): string {
    return getVehicleImage(vehicleInfo);
  }
}
