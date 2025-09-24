/**
 * Search Integration Tests
 * 
 * Tests to verify all search improvements work together correctly
 */

import { buildCleanEnglishQuery, buildPlatformOptimizedQuery, getQueryTransformationInfo } from '../searchHygiene';
import { deduplicateResults, getDeduplicationInfo } from '../resultDeduplication';
import { debounce, SingleFlight } from '../debounce';
import { searchDebugLogger, SearchTimer } from '../searchDebug';
import { PlatformSearchResult } from '../../services/platform-search/types';

// Mock vehicle info
const mockVehicleInfo = {
    manufacturer: 'Toyota',
    model: 'Corolla',
    year: 2018,
    engine: '1.8L'
};

describe('Search Hygiene', () => {
    test('should build clean English query', () => {
        const result = buildCleanEnglishQuery('בלמים', mockVehicleInfo);
        expect(result).toMatch(/Toyota.*Corolla.*2018.*brakes.*genuine.*car part/);
    });

    test('should handle Hebrew placeholder format', () => {
        const result = buildCleanEnglishQuery('בלמים קדמיים — front brakes', mockVehicleInfo);
        expect(result).toMatch(/front brakes/);
        expect(result).not.toMatch(/בלמים/); // Hebrew should be removed
    });

    test('should optimize for different platforms', () => {
        const base = 'brake pads';

        const amazonQuery = buildPlatformOptimizedQuery(base, 'amazon', mockVehicleInfo);
        const aliexpressQuery = buildPlatformOptimizedQuery(base, 'aliexpress', mockVehicleInfo);
        const ebayQuery = buildPlatformOptimizedQuery(base, 'ebay', mockVehicleInfo);

        expect(amazonQuery).toContain('genuine');
        expect(aliexpressQuery).toContain('auto parts');
        expect(aliexpressQuery).not.toContain('genuine'); // AliExpress doesn't use genuine
        expect(ebayQuery).toContain('automotive');
    });

    test('should provide query transformation info', () => {
        const info = getQueryTransformationInfo('מצבר — battery', mockVehicleInfo);
        expect(info.detected).toBe('hebrew-placeholder');
        expect(info.translated).toBe('battery');
        expect(info.final).toContain('battery');
    });
});

describe('Result Deduplication', () => {
    const mockResults: PlatformSearchResult[] = [
        {
            title: 'Brake Pads Set',
            priceValue: 45.99,
            currency: 'USD',
            image: 'image1.jpg',
            link: 'https://amazon.com/dp/B001TEST',
            source: 'amazon',
            priceDisplay: '$45.99',
            sellerName: 'Amazon',
            sellerRating: 4.5,
            condition: 'new',
            shippingCost: 0,
            deliveryEstimate: '2 days',
            isMatch: true,
            confidence: 0.9,
            matchedOEM: 'BP001'
        },
        {
            title: 'Brake Pads Set',
            priceValue: 45.99,
            currency: 'USD',
            image: 'image2.jpg',
            link: 'https://amazon.com/dp/B001TEST?ref=tracking', // Same product with tracking
            source: 'amazon',
            priceDisplay: '$45.99',
            sellerName: 'Amazon',
            sellerRating: 4.5,
            condition: 'new',
            shippingCost: 0,
            deliveryEstimate: '2 days',
            isMatch: true,
            confidence: 0.8,
            matchedOEM: 'BP001'
        },
        {
            title: 'Different Brake Pads',
            priceValue: 55.99,
            currency: 'USD',
            image: 'image3.jpg',
            link: 'https://ebay.com/item/12345',
            source: 'ebay',
            priceDisplay: '$55.99',
            sellerName: 'eBay Seller',
            sellerRating: 4.2,
            condition: 'new',
            shippingCost: 5.99,
            deliveryEstimate: '5 days',
            isMatch: false,
            confidence: 0.6,
            matchedOEM: null
        }
    ];

    test('should remove duplicates by canonical URL', () => {
        const deduplicated = deduplicateResults(mockResults);
        expect(deduplicated).toHaveLength(2); // Should remove the duplicate Amazon link
    });

    test('should preserve highest quality result in duplicates', () => {
        const deduplicated = deduplicateResults(mockResults);
        const amazonResult = deduplicated.find(r => r.source === 'amazon');
        expect(amazonResult?.confidence).toBe(0.9); // Should keep the higher confidence one
    });

    test('should provide deduplication info', () => {
        const info = getDeduplicationInfo(mockResults);
        expect(info.originalCount).toBe(3);
        expect(info.deduplicatedCount).toBe(2);
        expect(info.removedCount).toBe(1);
    });
});

describe('Debouncing and Single Flight', () => {
    test('should debounce function calls', async () => {
        let callCount = 0;
        const fn = () => callCount++;
        const debouncedFn = debounce(fn, 100);

        // Call multiple times quickly
        debouncedFn();
        debouncedFn();
        debouncedFn();

        expect(callCount).toBe(0); // Should not have called yet

        // Wait for debounce
        await new Promise(resolve => setTimeout(resolve, 150));
        expect(callCount).toBe(1); // Should have called once
    });

    test('should prevent concurrent executions with SingleFlight', async () => {
        const singleFlight = new SingleFlight<string>();
        let executionCount = 0;

        const slowOperation = async () => {
            executionCount++;
            await new Promise(resolve => setTimeout(resolve, 100));
            return 'result';
        };

        // Start multiple concurrent operations with same key
        const promises = [
            singleFlight.execute('test', slowOperation),
            singleFlight.execute('test', slowOperation),
            singleFlight.execute('test', slowOperation)
        ];

        const results = await Promise.all(promises);

        expect(executionCount).toBe(1); // Should only execute once
        expect(results).toEqual(['result', 'result', 'result']); // All should get same result
    });
});

describe('Search Debug Logging', () => {
    test('should track search operations', () => {
        searchDebugLogger.logPlatformSearch('amazon', 'brake pads', 5, {
            originalQuery: 'בלמים',
            executionTime: 1200,
            searchMethod: 'OEM enhanced'
        });

        const stats = searchDebugLogger.getPlatformStats();
        expect(stats.amazon).toBeDefined();
        expect(stats.amazon.searches).toBe(1);
        expect(stats.amazon.totalResults).toBe(5);
    });

    test('should measure execution time', () => {
        const timer = new SearchTimer();
        // Simulate some work
        const elapsed = timer.elapsed();
        expect(elapsed).toBeGreaterThanOrEqual(0);

        const stopped = timer.stop();
        expect(stopped).toBeGreaterThanOrEqual(elapsed);
    });
});

describe('Integration Test', () => {
    test('should work together in realistic scenario', async () => {
        // 1. Search hygiene: Hebrew input → clean English query
        const originalQuery = 'בלמים קדמיים';
        const cleanQuery = buildCleanEnglishQuery(originalQuery, mockVehicleInfo);
        expect(cleanQuery).toMatch(/Toyota.*Corolla.*2018.*brakes.*genuine/);

        // 2. Platform optimization
        const amazonQuery = buildPlatformOptimizedQuery(originalQuery, 'amazon', mockVehicleInfo);
        const aliexpressQuery = buildPlatformOptimizedQuery(originalQuery, 'aliexpress', mockVehicleInfo);
        expect(amazonQuery).not.toEqual(aliexpressQuery); // Should be different

        // 3. Mock search results with potential duplicates
        const rawResults: PlatformSearchResult[] = [
            // ... mock results that could have duplicates
        ];

        // 4. Deduplication
        const cleanResults = deduplicateResults(rawResults);

        // 5. Debug logging (would be controlled by flag in real usage)
        searchDebugLogger.logPlatformSearch('amazon', amazonQuery, cleanResults.length, {
            originalQuery: originalQuery,
            searchMethod: 'integration test',
            executionTime: 1500
        });

        // Verify the full pipeline works
        expect(cleanQuery.length).toBeGreaterThan(0);
        expect(cleanQuery).not.toContain('בלמים'); // Hebrew removed
    });
});
