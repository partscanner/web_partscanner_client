// Single aggregated marketplace search service
import { ENV } from '../config/env';
import { fetchWithBackoff } from '../utils/backoffFetch';
import { createLogger } from '../utils/log';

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

// Response from aggregated marketplace endpoint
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
  static async searchMarketplaces(payload: MarketplaceSearchRequest): Promise<MarketSearchResponse> {
    try {
      log.debug('Calling aggregated marketplace search', {
        ...payload,
        vinIncluded: false // Explicitly log VIN is never sent
      });

      const response = await fetchWithBackoff(
        `${ENV.apiBase}/api/marketplaces`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload)
        },
        { 
          maxRetries: 3, 
          baseDelayMs: 1000, 
          timeoutMs: 30000 
        }
      );

      if (!response.ok) {
        const errorText = await response.text().catch(() => 'Unknown error');
        throw new Error(`Marketplace search failed: ${response.status} ${response.statusText} - ${errorText}`);
      }

      const data: MarketSearchResponse = await response.json();
      
      // Validate response structure
      if (!data.results) {
        throw new Error('Invalid response: missing results object');
      }

      // Ensure all results have required url field
      Object.entries(data.results).forEach(([provider, items]) => {
        if (Array.isArray(items)) {
          data.results[provider as keyof typeof data.results] = items
            .filter(item => item.url) // Only keep items with URLs
            .slice(0, 10) // Limit to 10 items per provider
            .map(item => ({
              ...item,
              source: provider as MarketItem['source'] // Ensure source is set correctly
            }));
        }
      });

      log.debug('Marketplace search successful', {
        cleanSearch: data.cleanSearch,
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
      log.error('Marketplace search failed', {
        error: errorMessage,
        payload: {
          ...payload,
          // Don't log sensitive data
          vinPresent: false
        }
      });

      throw new Error(`Marketplace search failed: ${errorMessage}`);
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
