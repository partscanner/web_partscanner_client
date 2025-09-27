// Single aggregated marketplace search service
import { ENV } from '../config/env';
import { fetchWithBackoff } from '../utils/backoffFetch';
import { createLogger } from '../utils/log';
import type { MarketplaceSearchResponse } from './platform-search/types';

const log = createLogger('MarketplacesApiService');

// Unified marketplace item interface
export interface MarketItem {
  title: string;
  price?: string | number;
  priceValue?: number | null;
  currency?: string | null;
  priceDisplay?: string | null;
  image?: string;
  url: string; // required – used for navigation
  source: 'amazon' | 'ebay' | 'temu' | 'aliexpress' | 'madeinchina';
  sellerName?: string | null;
  sellerRating?: number | null;
  condition?: string | null;
  shippingCost?: number | null;
  deliveryEstimate?: string | null;
}

// Response from aggregated marketplace endpoint (legacy)
export interface MarketSearchResponse {
  cleanSearch: string;
  translated?: string;
  results: {
    amazon: MarketItem[];
    ebay: MarketItem[];
    temu: MarketItem[];
    aliexpress: MarketItem[];
    madeinchina: MarketItem[];
  };
  reqId?: string; // Backend request ID for debugging
}

// Backend error response structure
export interface MarketplaceError {
  error: {
    message: string;
    code?: string;
    details?: any;
  };
  reqId?: string;
}

// Request payload for marketplace search
export interface MarketplaceSearchRequest {
  maker: string;
  model: string;
  year: number;
  subModel?: string;
  engine?: string;
  userQuery: string;
  // VIN is NEVER included for privacy
}

/**
 * Aggregated marketplace search service
 * Single call to backend that handles all provider orchestration
 */
export class MarketplacesApiService {
  /**
   * Search all marketplaces through single aggregated endpoint
   * @param payload Search parameters - VIN is never included
   * @returns Aggregated results from all enabled providers
   */
  static async searchMarketplaces(payload: MarketplaceSearchRequest): Promise<MarketplaceSearchResponse> {
    // Build exact payload backend expects - no VIN/OEM, no client-side cleanSearch
    const exactPayload: MarketplaceSearchRequest = {
      maker: payload.maker || '',
      model: payload.model || '',
      year: Number(payload.year) || new Date().getFullYear(),
      userQuery: payload.userQuery?.trim() || '' // Raw userQuery - may be Hebrew
    };

    // Only add optional fields if they have meaningful values
    if (payload.subModel?.trim()) {
      exactPayload.subModel = payload.subModel.trim();
    }
    if (payload.engine?.trim()) {
      exactPayload.engine = payload.engine.trim();
    }

    try {
      // Development logging: payload keys only, no secrets
      if (ENV.nodeEnv === 'development') {
        console.debug('[MarketplacesApiService] Fresh POST to /api/marketplaces:', {
          payloadKeys: Object.keys(exactPayload),
          maker: exactPayload.maker,
          model: exactPayload.model,
          year: exactPayload.year,
          hasSubModel: !!exactPayload.subModel,
          hasEngine: !!exactPayload.engine,
          queryLength: exactPayload.userQuery.length,
          vinIncluded: false, // Never included
          oemIncluded: false  // Never included
        });
      }

      log.debug('Calling aggregated marketplace search', {
        ...exactPayload,
        vinIncluded: false, // Explicitly log VIN is never sent
        oemIncluded: false  // Explicitly log OEM is never sent
      });

      const response = await fetchWithBackoff(
        `${ENV.apiBase}/api/marketplaces`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(exactPayload)
        },
        {
          maxRetries: 3,
          baseDelayMs: 1000,
          timeoutMs: 30000
        }
      );

      if (!response.ok) {
        // Try to parse error as JSON first
        let errorData: MarketplaceError | null = null;

        try {
          const responseText = await response.text();
          if (responseText) {
            try {
              errorData = JSON.parse(responseText) as MarketplaceError;
            } catch {
              // responseText is not JSON, ignore and use default error
            }
          }
        } catch {
          // Failed to read response text, ignore and use default error
        }

        // Log full error details for debugging
        if (ENV.nodeEnv === 'development') {
          console.error('[MarketplacesApiService] Request failed:', {
            url: `${ENV.apiBase}/api/marketplaces`,
            payload: exactPayload,
            status: response.status,
            statusText: response.statusText,
            errorData,
            reqId: errorData?.reqId
          });
        }

        // Create user-friendly error with request ID
        const reqIdSuffix = errorData?.reqId ? ` Ref: ${errorData.reqId}` : '';
        const userMessage = errorData?.error?.message || 'Search service temporarily unavailable';

        throw new Error(`${userMessage}.${reqIdSuffix}`);
      }

      const data: MarketplaceSearchResponse = await response.json();

      // Validate response structure for new format
      if (!data.results) {
        throw new Error('Invalid response: missing results object');
      }

      // Ensure required fields are present
      if (!data.reqId) {
        throw new Error('Invalid response: missing reqId');
      }

      // Only filter/cap if backend doesn't already handle it (cap at 10 per provider as fallback)
      Object.entries(data.results).forEach(([provider, items]) => {
        if (Array.isArray(items)) {
          data.results[provider as keyof typeof data.results] = items
            .filter(item => item.url) // Only keep items with URLs
            .slice(0, 10) // Fallback cap (backend should handle this)
            .map(item => ({
              ...item,
              source: provider as MarketItem['source'] // Ensure source is set correctly
            }));
        }
      });

      // Development logging: response cleanSearch and per-provider counts
      if (ENV.nodeEnv === 'development') {
        const providerCounts = {
          amazon: data.results.amazon?.length || 0,
          ebay: data.results.ebay?.length || 0,
          temu: data.results.temu?.length || 0,
          aliexpress: data.results.aliexpress?.length || 0,
          madeinchina: data.results.madeinchina?.length || 0
        };

        console.debug('[MarketplacesApiService] Backend response:', {
          cleanSearch: data.cleanSearch,
          reqId: data.reqId,
          providerCounts,
          totalResults: Object.values(providerCounts).reduce((sum, count) => sum + count, 0)
        });
      }

      log.debug('Marketplace search successful', {
        cleanSearch: data.cleanSearch,
        reqId: data.reqId,
        providerCounts: {
          amazon: data.results.amazon?.length || 0,
          ebay: data.results.ebay?.length || 0,
          temu: data.results.temu?.length || 0,
          aliexpress: data.results.aliexpress?.length || 0,
          madeinchina: data.results.madeinchina?.length || 0
        }
      });

      return data;

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';

      // Log error with sanitized payload (no sensitive data)
      log.error('Marketplace search failed', {
        error: errorMessage,
        payload: {
          maker: exactPayload.maker,
          model: exactPayload.model,
          year: exactPayload.year,
          hasSubModel: !!exactPayload.subModel,
          hasEngine: !!exactPayload.engine,
          queryLength: exactPayload.userQuery?.length || 0,
          // Never log VIN/OEM or full query for privacy
          vinPresent: false,
          oemPresent: false
        }
      });

      // Re-throw with preserved message (includes reqId if available)
      throw error;
    }
  }

  /**
   * Health check for marketplace service
   */
  static async healthCheck(): Promise<boolean> {
    try {
      const response = await fetch(`${ENV.apiBase}/health`, {
        method: 'GET',
        headers: { 'Accept': 'application/json' }
      });
      return response.ok;
    } catch (error) {
      log.error('Marketplace health check failed', { error });
      return false;
    }
  }
}
