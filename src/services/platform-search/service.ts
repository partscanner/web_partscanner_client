// Simplified marketplace search service - single backend aggregator
import { getPlatforms } from './platforms';
import { getVehicleImage } from './helpers';
import { ENV } from '../../config/env';
import { createLogger } from '../../utils/log';
import { fetchWithBackoff } from '../../utils/backoffFetch';

import type { Platform, PlatformSearchResult } from './types';

// Component-specific logger
const log = createLogger('PlatformSearchService');

// Types for the new aggregated marketplace API
interface MarketplaceSearchRequest {
  maker: string;
  model: string;
  year: number;
  subModel?: string;
  engine?: string;
  userQuery: string;
  // VIN is NEVER included for privacy
}

interface MarketplaceSearchResponse {
  cleanSearch: string;
  translated?: string;
  results: {
    amazon: PlatformSearchResult[];
    ebay: PlatformSearchResult[];
    temu: PlatformSearchResult[];
    aliexpress: PlatformSearchResult[];
    madeinchina: PlatformSearchResult[];
  };
}

// Logger global inyectable desde la UI
let globalAddLog: ((type: any, message: string, platform?: string, data?: any) => void) | null = null;

export const setPlatformDebugLogger = (
  addLog: (type: any, message: string, platform?: string, data?: any) => void
) => {
  globalAddLog = addLog;
};

export class PlatformSearchService {
  private static platforms: Platform[] = getPlatforms();

  static getPlatforms(): Platform[] {
    return this.platforms;
  }

  /**
   * NEW: Single aggregated marketplace search through POST /api/marketplaces
   * Replaces all individual provider calls with one backend request
   */
  static async searchAll(
    userQuery: string,
    vehicleInfo?: any,
    onProgress?: (summary: { [provider: string]: number }) => void
  ): Promise<PlatformSearchResult[]> {
    if (!userQuery?.trim()) {
      log.warn('Empty user query provided');
      return [];
    }

    try {
      // Build request payload - VIN is NEVER included for privacy
      const requestPayload: MarketplaceSearchRequest = {
        maker: vehicleInfo?.manufacturer || '',
        model: vehicleInfo?.model || '',
        year: vehicleInfo?.year || new Date().getFullYear(),
        subModel: vehicleInfo?.subModel || undefined,
        engine: vehicleInfo?.engine || '',
        userQuery: userQuery.trim()
      };

      log.debug('Calling aggregated marketplace search', {
        ...requestPayload,
        // Explicitly log that VIN is not included
        vinIncluded: false
      });

      globalAddLog?.('api', `Starting marketplace search for "${userQuery}"`, 'marketplace-aggregator', {
        vehicleInfo: vehicleInfo ? `${vehicleInfo.manufacturer} ${vehicleInfo.model} ${vehicleInfo.year}` : 'none'
      });

      // Call the single aggregated endpoint
      const response = await fetchWithBackoff(
        `${ENV.apiBase}/api/marketplaces`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestPayload)
        },
        { maxRetries: 3, baseDelayMs: 1000, timeoutMs: 30000 }
      );

      if (!response.ok) {
        const errorText = await response.text().catch(() => 'Unknown error');
        throw new Error(`Marketplace search failed: ${response.status} ${response.statusText} - ${errorText}`);
      }

      const data: MarketplaceSearchResponse = await response.json();
      
      // Debug logging for cleanSearch (development only)
      if (ENV.nodeEnv === 'development') {
        log.debug('Backend marketplace response', {
          cleanSearch: data.cleanSearch,
          translated: data.translated,
          providerCounts: Object.entries(data.results).reduce((acc, [provider, results]) => {
            acc[provider] = results.length;
            return acc;
          }, {} as Record<string, number>)
        });
      }

      // Flatten results from all providers into single array
      const allResults: PlatformSearchResult[] = [];
      const providerSummary: { [provider: string]: number } = {};

      Object.entries(data.results).forEach(([provider, results]) => {
        if (Array.isArray(results)) {
          // Ensure each result has the correct source and URL
          const normalizedResults = results.map(result => ({
            ...result,
            source: provider,
            // Prioritize 'url' field over 'link' for consistency
            link: result.url || result.link
          })).filter(result => result.link); // Only include results with valid URLs
          
          allResults.push(...normalizedResults);
          providerSummary[provider] = normalizedResults.length;
          
          // Debug logging per provider (development only)
          if (ENV.nodeEnv === 'development' && normalizedResults.length > 0) {
            const sampleUrls = normalizedResults.slice(0, 2).map(r => r.link).filter(Boolean);
            console.log(`[FE] provider=${provider} items=${normalizedResults.length} url0=${sampleUrls[0] || 'none'} url1=${sampleUrls[1] || 'none'}`);
          }
        }
      });

      // Notify progress callback if provided (useful for UI updates)
      onProgress?.(providerSummary);

      globalAddLog?.('success', `Found ${allResults.length} total results from ${Object.keys(providerSummary).length} providers`, 'marketplace-aggregator', {
        cleanSearch: data.cleanSearch,
        providerCounts: providerSummary
      });

      return allResults;

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      log.error('Aggregated marketplace search failed', {
        error: errorMessage,
        userQuery,
        vehicleInfo: vehicleInfo ? {
          manufacturer: vehicleInfo.manufacturer,
          model: vehicleInfo.model,
          year: vehicleInfo.year,
          // VIN is not logged for privacy
          vinPresent: !!vehicleInfo.vin
        } : null
      });

      globalAddLog?.('error', `Marketplace search failed: ${errorMessage}`, 'marketplace-aggregator');
      
      throw new Error(`Search failed: ${errorMessage}`);
    }
  }

  /**
   * Legacy compatibility methods for existing components
   * These delegate to the new searchAll method
   */
  static async searchAllPlatforms(
    selectedPlatformIds: string[],
    query: string,
    vehicleInfo?: any,
    onPlatformComplete?: (platformId: string, results: PlatformSearchResult[]) => void
  ): Promise<PlatformSearchResult[]> {
    // The new backend handles all providers, so we ignore selectedPlatformIds
    // and let the backend determine which providers are enabled
    
    const onProgress = (summary: { [provider: string]: number }) => {
      // Simulate individual platform completion for existing UI compatibility
      Object.entries(summary).forEach(([provider, count]) => {
        if (selectedPlatformIds.includes(provider)) {
          // Create fake results array for compatibility
          const fakeResults = Array(count).fill(null).map((_, index) => ({
            title: `Result ${index + 1}`,
            source: provider,
            link: `https://${provider}.com/result${index + 1}`
          } as PlatformSearchResult));
          onPlatformComplete?.(provider, fakeResults);
        }
      });
    };

    try {
      const results = await this.searchAll(query, vehicleInfo, onProgress);
      
      // Filter results to only include selected platforms if specified
      if (selectedPlatformIds.length > 0) {
        return results.filter(result => selectedPlatformIds.includes(result.source));
      }
      
      return results;
    } catch (error) {
      // Notify all selected platforms of failure
      selectedPlatformIds.forEach(platformId => {
        onPlatformComplete?.(platformId, []);
      });
      throw error;
    }
  }

  /**
   * Get vehicle image for display (preserved from original)
   */
  static getVehicleImageForDisplay(vehicleInfo: any): string {
    return getVehicleImage(vehicleInfo);
  }
}