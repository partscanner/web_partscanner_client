// Servicio principal
import { AmazonApiService, setAmazonDebugLogger } from '../amazon';
import { ChatGPTOEMService } from '../oem/service.ts';
import { setChatGPTDebugLogger } from '../oem/client.ts';
import { getPlatforms } from './platforms';
import {
  buildEnhancedQuery,
  buildFallbackQuery,
  getBaseResultsForQuery,
  platformizeResults,
  getVehicleImage,
} from './helpers';
import { Platform, PlatformSearchResult } from './types';

// Logger global
let globalAddLog: ((type: any, message: string, platform?: string, data?: any) => void) | null = null;

export const setPlatformDebugLogger = (
  addLog: (type: any, message: string, platform?: string, data?: any) => void
) => {
  globalAddLog = addLog;
  setAmazonDebugLogger(addLog);
  setChatGPTDebugLogger(addLog);
};

export class PlatformSearchService {
  private static platforms: Platform[] = getPlatforms();

  static getPlatforms(): Platform[] {
    return this.platforms;
  }

  static async searchInPlatform(
    platformId: string,
    query: string,
    vehicleInfo?: any
  ): Promise<PlatformSearchResult[]> {
    const platform = this.platforms.find((p) => p.id === platformId);
    if (!platform) return [];

    // Amazon usa API real
    if (platformId === 'amazon') {
      const results = await this.searchRealAmazon(query, vehicleInfo);

      if (results.length === 0 && vehicleInfo) {
        console.log('Amazon: No results, trying fallback with vehicle info');
        const fallbackQuery = buildFallbackQuery(query, vehicleInfo);
        // anti rate-limit
        await new Promise((r) => setTimeout(r, 10_000));
        return await this.searchRealAmazon(fallbackQuery, vehicleInfo);
      }

      return results;
    }

    // Mock para otras plataformas (si las agregas)
    const enhancedQuery = buildEnhancedQuery(query, vehicleInfo);
    await new Promise((r) => setTimeout(r, platform.searchDelay));

    const base = getBaseResultsForQuery(enhancedQuery, vehicleInfo);
    return platformizeResults(platform, base, enhancedQuery);
  }

  /**
   * Búsqueda con ayuda OEM (primero intenta sacar OEM y buscar por OEM).
   */
  static async searchWithOEMEnhancement(
    platformId: string,
    query: string,
    vehicleInfo?: any
  ): Promise<PlatformSearchResult[]> {
    try {
      let searchQuery = query;
      if (vehicleInfo) {
        const extra = [vehicleInfo.manufacturer, vehicleInfo.model, vehicleInfo.sub_model]
          .filter(Boolean)
          .join(' ');
        if (extra) searchQuery = `${extra} ${query}`;
      }

      if (globalAddLog) {
        globalAddLog('oem', `מתחיל חיפוש מק"ט OEM עבור: "${searchQuery}"`, 'chatgpt', {
          originalQuery: query,
          enhancedQuery: searchQuery,
          vehicleInfo,
        });
      }

      const oemResult = await ChatGPTOEMService.findOEMWithRetry(vehicleInfo, query);

      if (oemResult?.partNumber) {
        if (globalAddLog) {
          globalAddLog(
            'oem',
            `נמצא מק"ט OEM: ${oemResult.partNumber} (ביטחון: ${oemResult.confidence}%)`,
            'chatgpt',
            oemResult
          );
        }

        let oemResults: PlatformSearchResult[] = [];
        if (globalAddLog) {
          globalAddLog('search', `מחפש עם מק"ט OEM ב-${platformId}: "${oemResult.partNumber}"`, platformId, {
            partNumber: oemResult.partNumber,
            platform: platformId,
          });
        }

        if (platformId === 'amazon') {
          oemResults = await this.searchRealAmazon(oemResult.partNumber, vehicleInfo);
        } else {
          // para otras plataformas mockeadas, podrías adaptar acá
          oemResults = await this.searchInPlatform(platformId, oemResult.partNumber, vehicleInfo);
        }

        if (oemResults.length > 0) {
          if (globalAddLog) {
            globalAddLog(
              'result',
              `נמצאו ${oemResults.length} תוצאות עם מק"ט OEM ב-${platformId}`,
              platformId,
              { resultsCount: oemResults.length, partNumber: oemResult.partNumber }
            );
          }

          return oemResults.map((r) => ({
            ...r,
            additionalInfo: {
              ...(r.additionalInfo ?? {}),
              oemPartNumber: oemResult.partNumber,
              oemConfidence: oemResult.confidence,
              searchMethod: `ChatGPT + ${platformId}`,
              originalQuery: searchQuery,
            },
          }));
        } else {
          if (globalAddLog) {
            globalAddLog(
              'search',
              `לא נמצאו תוצאות עם מק"ט OEM ב-${platformId}, עובר לחיפוש רגיל`,
              platformId,
              { partNumber: oemResult.partNumber }
            );
          }
          await new Promise((r) => setTimeout(r, 15_000));
        }
      } else {
        if (globalAddLog) {
          globalAddLog('oem', 'לא נמצא מק"ט OEM, עובר לחיפוש רגיל', 'chatgpt', { searchQuery });
        }
      }

      if (globalAddLog) {
        globalAddLog('search', `חוזר לחיפוש רגיל ב-${platformId}`, platformId);
      }
      return await this.searchInPlatform(platformId, query, vehicleInfo);
    } catch (error) {
      console.error('שגיאה בחיפוש משופר עם OEM:', error);
      if (globalAddLog) {
        globalAddLog(
          'error',
          `שגיאה בחיפוש OEM: ${error instanceof Error ? error.message : 'שגיאה לא ידועה'}`,
          platformId,
          error
        );
      }
      return await this.searchInPlatform(platformId, query, vehicleInfo);
    }
  }

  /**
   * Amazon (RapidAPI real).
   */
  private static async searchRealAmazon(
    query: string,
    vehicleInfo?: any
  ): Promise<PlatformSearchResult[]> {
    try {
      const products = await AmazonApiService.searchCarParts(query, vehicleInfo);
      if (!products?.length) {
        console.log('Amazon: No real products found, returning empty results');
        return [];
      }
      return products.map((p) => AmazonApiService.convertToSearchResult(p)).slice(0, 6);
    } catch (err) {
      console.error('Error searching real Amazon:', err);
      console.log('Amazon: API error, returning empty results');
      return [];
    }
  }

  /**
   * Búsqueda secuencial (anti rate-limit). Reporta progreso con `onPlatformComplete`.
   *
   * ⚠️ BUG corregido: en tu versión anterior se pasaba un `onOEMFound` inexistente
   * a `searchWithOEMEnhancement`. Eliminado.
   */
  static async searchAllPlatforms(
    selectedPlatformIds: string[],
    query: string,
    vehicleInfo?: any,
    onPlatformComplete?: (platformId: string, results: PlatformSearchResult[]) => void,
    useOEMEnhancement: boolean = false
  ): Promise<PlatformSearchResult[]> {
    const all: PlatformSearchResult[] = [];

    for (let i = 0; i < selectedPlatformIds.length; i++) {
      const platformId = selectedPlatformIds[i];

      try {
        if (i > 0) {
          await new Promise((r) => setTimeout(r, 10_000)); // 10s anti 429
        }

        const results = useOEMEnhancement
          ? await this.searchWithOEMEnhancement(platformId, query, vehicleInfo)
          : await this.searchInPlatform(platformId, query, vehicleInfo);

        onPlatformComplete?.(platformId, results);
        all.push(...results);
      } catch (error) {
        console.error(`Error searching in platform ${platformId}:`, error);
        onPlatformComplete?.(platformId, []);
      }
    }

    return all;
  }

  /**
   * Expuesto para UI
   */
  static getVehicleImageForDisplay(vehicleInfo: any): string {
    return getVehicleImage(vehicleInfo);
  }
}
