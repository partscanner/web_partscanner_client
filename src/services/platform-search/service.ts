// Simplified platform search service using aggregated marketplace API
import { getPlatforms } from './platforms';
import { getVehicleImage } from './helpers';
import { MarketplacesApiService, MarketItem, MarketSearchResponse, MarketplaceSearchRequest } from '../marketplacesApiService';
import { ENV } from '../../config/env';
import { createLogger } from '../../utils/log';

import type { Platform, PlatformSearchResult, MarketplaceSearchResponse } from './types';

// Component-specific logger
const log = createLogger('PlatformSearchService');

// Logger global injectable from UI
let globalAddLog: ((type: any, message: string, platform?: string, data?: any) => void) | null = null;

export const setPlatformDebugLogger = (
  addLog: (type: any, message: string, platform?: string, data?: any) => void
) => {
  globalAddLog = addLog;
};

/**
 * Convert MarketItem to legacy PlatformSearchResult for UI compatibility
 */
function convertMarketItemToSearchResult(item: MarketItem): PlatformSearchResult {
  return {
    title: item.title,
    priceValue: item.priceValue || (typeof item.price === 'number' ? item.price : null),
    currency: item.currency || 'USD',
    image: item.image || null,
    link: item.url, // Use url as link for navigation
    source: item.source,
    priceDisplay: item.priceDisplay || (item.price ? String(item.price) : null),
    sellerName: item.sellerName || null,
    sellerRating: item.sellerRating || null,
    condition: item.condition || null,
    shippingCost: item.shippingCost || null,
    deliveryEstimate: item.deliveryEstimate || null,
    isMatch: true, // Assume backend vetting is correct
    confidence: 1.0, // Backend handles confidence
    matchedOEM: null // OEM logic is server-side only
  };
}

export class PlatformSearchService {
  private static platforms: Platform[] = getPlatforms();

  static getPlatforms(): Platform[] {
    return this.platforms;
  }

  /**
   * Search marketplaces and return full response (preferred method)
   * Returns complete MarketplaceSearchResponse including reqId, cleanSearch, parts, errors
   */
  static async searchMarketplaces(
    userQuery: string,
    vehicleInfo?: any
  ): Promise<MarketplaceSearchResponse> {
    if (!userQuery?.trim()) {
      throw new Error('Empty user query provided');
    }

    try {
      // Build request payload - VIN and OEM are NEVER included for privacy
      const payload: MarketplaceSearchRequest = {
        maker: vehicleInfo?.manufacturer || '',
        model: vehicleInfo?.model || '',
        year: Number(vehicleInfo?.year) || new Date().getFullYear(),
        userQuery: userQuery.trim()
      };

      // Only add optional fields if they have meaningful values
      if (vehicleInfo?.subModel?.trim()) {
        payload.subModel = vehicleInfo.subModel.trim();
      }
      if (vehicleInfo?.engine?.trim()) {
        payload.engine = vehicleInfo.engine.trim();
      }

      globalAddLog?.('api', `Starting marketplace search for "${userQuery}"`, 'marketplace-search', {
        vehicle: vehicleInfo ? `${vehicleInfo.manufacturer} ${vehicleInfo.model} ${vehicleInfo.year}` : 'none',
        payload: {
          maker: payload.maker,
          model: payload.model,
          year: payload.year,
          hasSubModel: !!payload.subModel,
          hasEngine: !!payload.engine,
          queryLength: payload.userQuery.length
        },
        vinIncluded: false,
        oemIncluded: false
      });

      // Call aggregated marketplace endpoint and return full response
      const response = await MarketplacesApiService.searchMarketplaces(payload);

      globalAddLog?.('success', `Marketplace search completed`, 'marketplace-search', {
        cleanSearch: response.cleanSearch,
        reqId: response.reqId,
        totalResults: Object.values(response.results).reduce((sum, items) => sum + items.length, 0),
        providerCounts: {
          amazon: response.results.amazon?.length || 0,
          ebay: response.results.ebay?.length || 0,
          temu: response.results.temu?.length || 0,
          aliexpress: response.results.aliexpress?.length || 0,
          madeinchina: response.results.madeinchina?.length || 0
        }
      });

      return response;

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      log.error('Marketplace search failed', {
        error: errorMessage,
        userQuery,
        vehicleInfo: vehicleInfo ? {
          manufacturer: vehicleInfo.manufacturer,
          model: vehicleInfo.model,
          year: vehicleInfo.year,
          vinPresent: !!vehicleInfo.vin
        } : null
      });

      globalAddLog?.('error', `Marketplace search failed: ${errorMessage}`, 'marketplace-search');
      
      throw new Error(`Search failed: ${errorMessage}`);
    }
  }

  /**
   * Single aggregated marketplace search (legacy method)
   * Replaces all individual provider orchestration with one backend call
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
      // Build request payload - VIN and OEM are NEVER included for privacy
      const payload: MarketplaceSearchRequest = {
        maker: vehicleInfo?.manufacturer || '',
        model: vehicleInfo?.model || '',
        year: Number(vehicleInfo?.year) || new Date().getFullYear(),
        userQuery: userQuery.trim()
      };

      // Only add optional fields if they have meaningful values
      if (vehicleInfo?.subModel?.trim()) {
        payload.subModel = vehicleInfo.subModel.trim();
      }
      if (vehicleInfo?.engine?.trim()) {
        payload.engine = vehicleInfo.engine.trim();
      }

      globalAddLog?.('api', `Starting aggregated marketplace search for "${userQuery}"`, 'marketplace-aggregator', {
        vehicle: vehicleInfo ? `${vehicleInfo.manufacturer} ${vehicleInfo.model} ${vehicleInfo.year}` : 'none',
        payload: {
          maker: payload.maker,
          model: payload.model,
          year: payload.year,
          hasSubModel: !!payload.subModel,
          hasEngine: !!payload.engine,
          queryLength: payload.userQuery.length
        },
        vinIncluded: false,
        oemIncluded: false,
        cleanSearchDuplication: false // No client-side cleanSearch construction
      });

      // Single call to aggregated marketplace endpoint
      const response: MarketSearchResponse = await MarketplacesApiService.searchMarketplaces(payload);
      
      // Convert to flat array and track progress
      const allResults: PlatformSearchResult[] = [];
      const providerSummary: { [provider: string]: number } = {};

      // Process results from each provider
      Object.entries(response.results).forEach(([provider, items]) => {
        if (Array.isArray(items) && items.length > 0) {
          const convertedResults = items.map(convertMarketItemToSearchResult);
          allResults.push(...convertedResults);
          providerSummary[provider] = items.length;
          
          // Debug logging per provider (development only)
          if (ENV.nodeEnv === 'development') {
            const sampleUrls = items.slice(0, 2).map(item => item.url).filter(Boolean);
            console.log(`[FE] provider=${provider} items=${items.length} url0=${sampleUrls[0] || 'none'} url1=${sampleUrls[1] || 'none'}`);
          }
        } else {
          providerSummary[provider] = 0;
        }
      });

      // Notify progress callback if provided
      onProgress?.(providerSummary);

      globalAddLog?.('success', `Found ${allResults.length} total results from aggregated search`, 'marketplace-aggregator', {
        cleanSearch: response.cleanSearch,
        providerCounts: providerSummary,
        translated: response.translated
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
          // VIN is never logged for privacy
          vinPresent: !!vehicleInfo.vin
        } : null
      });

      globalAddLog?.('error', `Marketplace search failed: ${errorMessage}`, 'marketplace-aggregator');
      
      throw new Error(`Search failed: ${errorMessage}`);
    }
  }

  /**
   * Legacy compatibility method for existing components
   * Delegates to the new aggregated search
   */
  static async searchAllPlatforms(
    selectedPlatformIds: string[],
    query: string,
    vehicleInfo?: any,
    onPlatformComplete?: (platformId: string, results: PlatformSearchResult[]) => void
  ): Promise<PlatformSearchResult[]> {
    // Backend handles all provider selection, so we ignore selectedPlatformIds
    // and let the backend determine which providers are enabled
    
    const onProgress = (summary: { [provider: string]: number }) => {
      // Simulate individual platform completion for existing UI compatibility
      Object.entries(summary).forEach(([provider]) => {
        if (selectedPlatformIds.includes(provider) || selectedPlatformIds.length === 0) {
          // Create mock results for compatibility - actual results come from searchAll
          const mockResults: PlatformSearchResult[] = [];
          onPlatformComplete?.(provider, mockResults);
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