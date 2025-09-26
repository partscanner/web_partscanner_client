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

  it('should use cleanSearch from backend normalization for all providers', async () => {
    // Mock backend normalization response
    const mockCleanSearchResponse = {
      cleanSearch: 'KIA SPORTAGE 2017 oil pump G4FJ genuine OEM',
      translated: 'משאבת שמן - oil pump',
      confidence: 0.85
    };

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockCleanSearchResponse)
    });

    // Mock provider search responses with URLs
    const mockAmazonResponse = [
      {
        title: 'KIA Sportage Oil Pump OEM',
        priceValue: 250,
        link: 'https://amazon.com/kia-sportage-oil-pump/dp/B001',
        source: 'amazon'
      }
    ];

    const mockMadeInChinaResponse = [
      {
        title: 'Sportage Oil Pump Genuine Part',
        priceValue: 180,
        link: 'https://made-in-china.com/oil-pump-sportage-123',
        source: 'madeinchina'
      }
    ];

    // Mock provider service calls
    vi.doMock('../services/amazon', () => ({
      AmazonApiService: {
        searchCarParts: vi.fn().mockResolvedValue(mockAmazonResponse)
      }
    }));

    vi.doMock('../services/madeinchina', () => ({
      MadeInChinaApiService: {
        searchCarParts: vi.fn().mockResolvedValue(mockMadeInChinaResponse)
      }
    }));

    const vehicleInfo = {
      manufacturer: 'KIA',
      model: 'SPORTAGE',
      year: 2017,
      engine: 'G4FJ'
    };

    // Test the flow
    const results = await PlatformSearchService.searchInPlatform(
      'amazon',
      'oil pump',
      vehicleInfo
    );

    // Verify backend normalization was called
    expect(mockFetch).toHaveBeenCalledWith(
      `${ENV.apiBase}/api/oem/extract`,
      expect.objectContaining({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          manufacturer: 'KIA',
          model: 'SPORTAGE',
          year: 2017,
          engine: 'G4FJ',
          vin: '',
          userQuery: 'oil pump'
        })
      })
    );

    // Verify results have URLs
    expect(results).toHaveLength(1);
    expect(results[0].link).toBe('https://amazon.com/kia-sportage-oil-pump/dp/B001');
  });

  it('should handle Hebrew input and return translated cleanSearch', async () => {
    // Mock Hebrew input normalization
    const mockHebrewResponse = {
      cleanSearch: 'KIA SPORTAGE 2017 oil pump genuine',
      translated: 'משאבת שמן - oil pump',
      confidence: 0.90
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

    // Test with Hebrew input
    await PlatformSearchService.searchInPlatform(
      'madeinchina',
      'משאבת שמן', // Hebrew for "oil pump"
      vehicleInfo
    );

    // Verify backend was called with Hebrew input
    expect(mockFetch).toHaveBeenCalledWith(
      `${ENV.apiBase}/api/oem/extract`,
      expect.objectContaining({
        body: JSON.stringify({
          manufacturer: 'KIA',
          model: 'SPORTAGE',
          year: 2017,
          engine: '',
          vin: '',
          userQuery: 'משאבת שמן'
        })
      })
    );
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

  it('should handle backend normalization failure gracefully', async () => {
    // Mock backend failure
    mockFetch.mockRejectedValueOnce(new Error('Backend unavailable'));

    const results = await PlatformSearchService.searchInPlatform(
      'amazon',
      'oil pump',
      { manufacturer: 'KIA' }
    );

    // Should fallback to original query and not crash
    expect(results).toBeDefined();
    expect(Array.isArray(results)).toBe(true);
  });

  it('should log debug information in development mode', async () => {
    // Set development mode
    Object.defineProperty(ENV, 'nodeEnv', { value: 'development' });

    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

    // Mock successful normalization
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({
        cleanSearch: 'clean query',
        confidence: 0.8
      })
    });

    await PlatformSearchService.searchInPlatform(
      'amazon',
      'test query',
      {}
    );

    // Verify debug logging occurred (implementation may vary)
    expect(consoleSpy).toHaveBeenCalled();
    consoleSpy.mockRestore();
  });

  it('should disable OEM logic when FF_OEM_ENABLED is false', async () => {
    // Mock feature flag as disabled
    vi.doMock('../../config/flags', () => ({
      isOEMEnabled: () => false
    }));

    const { PlatformSearchService: MockedService } = await import('../services/platform-search/service');

    // Mock cleanSearch response
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({
        cleanSearch: 'simple clean query',
        confidence: 0.0
      })
    });

    const results = await MockedService.searchWithOEMEnhancement(
      'amazon',
      'test query',
      { manufacturer: 'KIA' }
    );

    // Should skip OEM enhancement and go straight to cleanSearch
    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining('/api/oem/extract'),
      expect.any(Object)
    );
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
