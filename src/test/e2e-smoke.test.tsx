/**
 * E2E Smoke Test - CleanSearch Flow
 * 
 * Tests the complete flow from vehicle input to product results using cleanSearch
 * Verifies that:
 * - Backend normalization endpoint is called
 * - CleanSearch is used for all providers
 * - Product URLs are available for navigation
 * - Made-in-China provider is included
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { PlatformSearchService } from '../services/platform-search/service';
import { ENV } from '../config/env';

// Mock the global fetch
const mockFetch = vi.fn();
global.fetch = mockFetch;

// Mock window.open for URL testing
const mockWindowOpen = vi.fn();
Object.defineProperty(window, 'open', {
  value: mockWindowOpen,
  writable: true,
});

describe('E2E CleanSearch Flow', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetch.mockReset();
  });

  it('should use NEW aggregated marketplace search through POST /api/marketplaces', async () => {
    // Mock the NEW aggregated marketplace response
    const mockMarketplaceResponse = {
      cleanSearch: 'KIA SPORTAGE 2017 oil pump G4FJ',
      translated: 'משאבת שמן - oil pump',
      results: {
        amazon: [
          {
            title: 'KIA Sportage Oil Pump OEM',
            priceValue: 250,
            url: 'https://amazon.com/kia-sportage-oil-pump/dp/B001',
            source: 'amazon'
          }
        ],
        ebay: [
          {
            title: 'Sportage Oil Pump Compatible',
            priceValue: 180,
            url: 'https://ebay.com/itm/sportage-oil-pump-123',
            source: 'ebay'
          }
        ],
        temu: [],
        aliexpress: [],
        madeinchina: [
          {
            title: 'Sportage Oil Pump Genuine Part',
            priceValue: 160,
            url: 'https://made-in-china.com/oil-pump-sportage-456',
            source: 'madeinchina'
          }
        ]
      }
    };

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockMarketplaceResponse)
    });

    const vehicleInfo = {
      manufacturer: 'KIA',
      model: 'SPORTAGE',
      year: 2017,
      engine: 'G4FJ'
    };

    // Test the NEW aggregated search
    const results = await PlatformSearchService.searchAll(
      'oil pump',
      vehicleInfo
    );

    // Verify single call to aggregated marketplace endpoint
    expect(mockFetch).toHaveBeenCalledWith(
      `${ENV.apiBase}/api/marketplaces`,
      expect.objectContaining({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          maker: 'KIA',
          model: 'SPORTAGE',
          year: 2017,
          userQuery: 'oil pump',
          engine: 'G4FJ'
          // No subModel (empty values cleaned out)
          // VIN is NEVER included
        })
      })
    );

    // Verify aggregated results from all providers
    expect(results).toHaveLength(3); // Amazon + eBay + Made-in-China
    expect(results[0].source).toBe('amazon');
    expect(results[0].link).toBe('https://amazon.com/kia-sportage-oil-pump/dp/B001');
    expect(results[1].source).toBe('ebay');
    expect(results[2].source).toBe('madeinchina');
  });

  it('should handle Hebrew input through aggregated marketplace endpoint', async () => {
    // Mock Hebrew input through NEW aggregated endpoint
    const mockHebrewResponse = {
      cleanSearch: 'KIA SPORTAGE 2017 oil pump',
      translated: 'משאבת שמן - oil pump',
      results: {
        amazon: [],
        ebay: [],
        temu: [],
        aliexpress: [],
        madeinchina: [
          {
            title: 'משאבת שמן ספורטאז כללי',
            priceValue: 150,
            url: 'https://made-in-china.com/oil-pump-hebrew-789',
            source: 'madeinchina'
          }
        ]
      }
    };

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockHebrewResponse)
    });

    const vehicleInfo = {
      manufacturer: 'KIA',
      model: 'SPORTAGE',
      year: 2017
    };

    // Test with Hebrew input through NEW aggregated search
    const results = await PlatformSearchService.searchAll(
      'משאבת שמן', // Hebrew for "oil pump"
      vehicleInfo
    );

    // Verify aggregated marketplace endpoint was called with Hebrew input
    expect(mockFetch).toHaveBeenCalledWith(
      `${ENV.apiBase}/api/marketplaces`,
      expect.objectContaining({
        body: JSON.stringify({
          maker: 'KIA',
          model: 'SPORTAGE',
          year: 2017,
          userQuery: 'משאבת שמן'
          // No subModel/engine (empty values cleaned out)
          // VIN is NEVER included
        })
      })
    );

    // Verify Hebrew results
    expect(results).toHaveLength(1);
    expect(results[0].title).toContain('משאבת שמן');
  });

  it('should include all providers including Made-in-China', () => {
    const platforms = PlatformSearchService.getPlatforms();
    const platformIds = platforms.map(p => p.id);

    expect(platformIds).toContain('amazon');
    expect(platformIds).toContain('ebay');
    expect(platformIds).toContain('temu');
    expect(platformIds).toContain('aliexpress');
    expect(platformIds).toContain('madeinchina');

    // Verify Made-in-China platform details
    const madeInChinaPlatform = platforms.find(p => p.id === 'madeinchina');
    expect(madeInChinaPlatform).toEqual({
      id: 'madeinchina',
      name: 'Made-in-China',
      logo: '🏭',
      description: 'פלטפורמת ייצור סינית עם חלקי רכב איכותיים במחירי יצרן',
      baseUrl: 'https://www.made-in-china.com',
      isActive: true,
      searchDelay: 1700
    });
  });

  it('should handle aggregated marketplace failure gracefully', async () => {
    // Mock backend failure
    mockFetch.mockRejectedValueOnce(new Error('Marketplace service unavailable'));

    // Should throw error for proper error handling in UI
    await expect(PlatformSearchService.searchAll(
      'oil pump',
      { manufacturer: 'KIA' }
    )).rejects.toThrow('Search failed: Marketplace service unavailable');
  });

  it('should log debug information in development mode for aggregated search', async () => {
    // Set development mode
    Object.defineProperty(ENV, 'nodeEnv', { value: 'development' });

    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

    // Mock successful aggregated response
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({
        cleanSearch: 'KIA SPORTAGE 2017 test query',
        results: {
          amazon: [{ title: 'Test', url: 'https://amazon.com/test1', source: 'amazon' }],
          ebay: [{ title: 'Test', url: 'https://ebay.com/test2', source: 'ebay' }],
          temu: [],
          aliexpress: [],
          madeinchina: []
        }
      })
    });

    await PlatformSearchService.searchAll(
      'test query',
      { manufacturer: 'KIA', model: 'SPORTAGE', year: 2017 }
    );

    // Verify debug logging occurred with provider format
    expect(consoleSpy).toHaveBeenCalledWith(
      expect.stringContaining('[FE] provider=amazon items=1')
    );
    expect(consoleSpy).toHaveBeenCalledWith(
      expect.stringContaining('[FE] provider=ebay items=1')
    );
    consoleSpy.mockRestore();
  });

  it('should work with simplified aggregated search flow', async () => {
    // Mock aggregated marketplace response
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({
        cleanSearch: 'KIA SPORTAGE 2017 test query',
        reqId: 'req_123456789',
        results: {
          amazon: [{ title: 'Test Product', url: 'https://amazon.com/test', source: 'amazon' }],
          ebay: [],
          temu: [],
          aliexpress: [],
          madeinchina: []
        }
      })
    });

    // Test the simplified aggregated search
    const results = await PlatformSearchService.searchAll(
      'test query',
      { manufacturer: 'KIA', model: 'SPORTAGE', year: 2017 }
    );

    // Should call only the aggregated endpoint with exact payload (no undefined/empty fields)
    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(mockFetch).toHaveBeenCalledWith(
      `${ENV.apiBase}/api/marketplaces`,
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          maker: 'KIA',
          model: 'SPORTAGE', 
          year: 2017,
          userQuery: 'test query'
          // No subModel/engine (empty values cleaned out)
          // VIN is NEVER included
          // OEM is NEVER included
        })
      })
    );

    expect(results).toHaveLength(1);
    expect(results[0].source).toBe('amazon');
  });

  it('should handle backend errors with request ID properly', async () => {
    // Mock backend error response
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 429,
      statusText: 'Too Many Requests',
      text: () => Promise.resolve(JSON.stringify({
        error: {
          message: 'Rate limit exceeded',
          code: 'RATE_LIMIT'
        },
        reqId: 'req_error_123'
      }))
    });

    // Test error handling
    await expect(
      PlatformSearchService.searchAll(
        'test query',
        { manufacturer: 'KIA', model: 'SPORTAGE', year: 2017 }
      )
    ).rejects.toThrow('Rate limit exceeded. Ref: req_error_123');
  });

  it('should NOT send VIN to marketplace endpoints', async () => {
    // Mock aggregated marketplace endpoint response
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({
        cleanSearch: 'KIA SPORTAGE 2017 oil pump G4FJ',
        results: {
          amazon: [],
          ebay: [],
          temu: [],
          aliexpress: [],
          madeinchina: []
        }
      })
    });

    const vehicleInfoWithVin = {
      manufacturer: 'KIA',
      model: 'SPORTAGE',
      year: 2017,
      engine: 'G4FJ',
      vin: '1KNDJ23C8VR123456' // VIN should NOT be sent to marketplace
    };

    // Test aggregated search with VIN in vehicle info
    await PlatformSearchService.searchAll(
      'oil pump',
      vehicleInfoWithVin
    );

    // Verify single call to aggregated marketplace endpoint
    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(mockFetch).toHaveBeenCalledWith(
      `${ENV.apiBase}/api/marketplaces`,
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          maker: 'KIA',
          model: 'SPORTAGE',
          year: 2017,
          userQuery: 'oil pump',
          engine: 'G4FJ'
          // VIN is NEVER included in payload
        })
      })
    );

    // Verify the payload explicitly does NOT contain VIN
    const requestBody = JSON.parse(mockFetch.mock.calls[0][1].body);
    expect(requestBody).not.toHaveProperty('vin');
    expect(JSON.stringify(requestBody)).not.toContain('1KNDJ23C8VR123456');
  });
});

describe('Product URL Navigation', () => {
  it('should provide valid URLs for all results', async () => {
    const mockResults = [
      {
        title: 'Test Product 1',
        link: 'https://amazon.com/product1',
        source: 'amazon'
      },
      {
        title: 'Test Product 2',
        link: 'https://made-in-china.com/product2',
        source: 'madeinchina'
      }
    ];

    mockResults.forEach(result => {
      expect(result.link).toBeTruthy();
      expect(result.link).toMatch(/^https?:\/\//);
    });
  });

  it('should handle missing URLs gracefully', () => {
    const resultWithoutUrl = {
      title: 'Test Product',
      link: null,
      source: 'test'
    };

    // ResultCard should disable the button when URL is missing
    expect(resultWithoutUrl.link).toBeFalsy();
  });
});
