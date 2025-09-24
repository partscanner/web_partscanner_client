/**
 * Result Deduplication Utilities
 * 
 * Provides deduplication logic for marketplace search results to remove
 * duplicates that may slip past backend filtering.
 */

import { PlatformSearchResult } from '../services/platform-search/types';

/**
 * Creates a canonical URL for deduplication by normalizing common variations
 */
function createCanonicalUrl(url: string | null): string | null {
    if (!url) return null;

    try {
        const parsed = new URL(url);

        // Remove common tracking parameters
        const trackingParams = [
            'ref', 'ref_', 'tag', 'campaign', 'source', 'medium', 'utm_source',
            'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'fbclid',
            'gclid', 'msclkid', '_ga', 'mc_cid', 'mc_eid'
        ];

        trackingParams.forEach(param => {
            parsed.searchParams.delete(param);
        });

        // Normalize pathname
        parsed.pathname = parsed.pathname.replace(/\/+$/, '') || '/';

        // Sort search params for consistent comparison
        parsed.searchParams.sort();

        return parsed.toString();
    } catch {
        // If URL parsing fails, return cleaned original
        return url.replace(/[?&](?:ref|tag|campaign|source|medium|utm_[^&]*|fbclid|gclid|_ga)[^&]*/gi, '');
    }
}

/**
 * Extracts a potential external ID from URL or title
 */
function extractExternalId(result: PlatformSearchResult): string | null {
    const { link, title } = result;

    // Try to extract ID from URL
    if (link) {
        // Amazon ASIN
        const amazonMatch = link.match(/\/dp\/([A-Z0-9]{10})|\/gp\/product\/([A-Z0-9]{10})|asin=([A-Z0-9]{10})/i);
        if (amazonMatch) {
            return `amazon:${amazonMatch[1] || amazonMatch[2] || amazonMatch[3]}`;
        }

        // eBay item ID  
        const ebayMatch = link.match(/\/itm\/(\d+)|item=(\d+)/i);
        if (ebayMatch) {
            return `ebay:${ebayMatch[1] || ebayMatch[2]}`;
        }

        // AliExpress item ID
        const aliexpressMatch = link.match(/\/item\/(\d+)|item_id=(\d+)/i);
        if (aliexpressMatch) {
            return `aliexpress:${aliexpressMatch[1] || aliexpressMatch[2]}`;
        }

        // Temu item ID
        const temuMatch = link.match(/\/item\/([^/?]+)|goods_id=([^&]*)/i);
        if (temuMatch) {
            return `temu:${temuMatch[1] || temuMatch[2]}`;
        }
    }

    // Try to extract part numbers from title
    if (title) {
        const partNumberMatch = title.match(/\b([A-Z0-9]{6,20})\b/);
        if (partNumberMatch) {
            return `part:${partNumberMatch[1]}`;
        }
    }

    return null;
}

/**
 * Creates a composite key for title + price deduplication
 */
function createTitlePriceKey(result: PlatformSearchResult): string | null {
    const { title, priceValue, source } = result;

    if (!title) return null;

    // Normalize title: remove extra spaces, convert to lowercase, remove common noise words
    const normalizedTitle = title
        .toLowerCase()
        .replace(/\s+/g, ' ')
        .replace(/\b(for|compatible|fits|oem|genuine|new|used|auto|car|automotive)\b/gi, '')
        .trim();

    const price = priceValue ? Math.round(priceValue * 100) : 'no-price'; // Use cents to avoid float issues

    return `${source}:${normalizedTitle}:${price}`;
}

/**
 * Generates deduplication keys for a result
 */
function generateDeduplicationKeys(result: PlatformSearchResult): string[] {
    const keys: string[] = [];

    // 1. Canonical URL (highest priority)
    const canonicalUrl = createCanonicalUrl(result.link);
    if (canonicalUrl) {
        keys.push(`url:${canonicalUrl}`);
    }

    // 2. External ID (high priority)
    const externalId = extractExternalId(result);
    if (externalId) {
        keys.push(`id:${externalId}`);
    }

    // 3. Title + Price combination (medium priority)
    const titlePriceKey = createTitlePriceKey(result);
    if (titlePriceKey) {
        keys.push(`title-price:${titlePriceKey}`);
    }

    return keys;
}

/**
 * Quality score for result ranking during deduplication
 */
function calculateQualityScore(result: PlatformSearchResult): number {
    let score = 0;

    // Base score by source (preference order)
    switch (result.source) {
        case 'amazon':
            score += 100;
            break;
        case 'aliexpress':
            score += 90;
            break;
        case 'ebay':
            score += 80;
            break;
        case 'temu':
            score += 70;
            break;
        default:
            score += 50;
    }

    // Boost for OEM matches
    if (result.isMatch === true) {
        score += 50;
    }

    // Boost for high confidence
    if (result.confidence && result.confidence > 0.8) {
        score += 30;
    }

    // Boost for complete information
    if (result.title && result.priceValue && result.image) {
        score += 20;
    }

    // Boost for seller rating
    if (result.sellerRating && result.sellerRating > 4.0) {
        score += 10;
    }

    // Penalty for missing key information
    if (!result.title) score -= 20;
    if (!result.priceValue) score -= 10;
    if (!result.image) score -= 5;

    return score;
}

/**
 * Deduplicates an array of search results
 * @param results Array of search results to deduplicate
 * @returns Deduplicated array with highest quality results preserved
 */
export function deduplicateResults(results: PlatformSearchResult[]): PlatformSearchResult[] {
    if (!results || results.length <= 1) {
        return results;
    }

    const seenKeys = new Set<string>();
    const deduplicated: PlatformSearchResult[] = [];
    const duplicateGroups = new Map<string, PlatformSearchResult[]>();

    // First pass: group by deduplication keys
    for (const result of results) {
        const keys = generateDeduplicationKeys(result);
        let isDuplicate = false;

        for (const key of keys) {
            if (seenKeys.has(key)) {
                isDuplicate = true;
                if (!duplicateGroups.has(key)) {
                    duplicateGroups.set(key, []);
                }
                duplicateGroups.get(key)!.push(result);
                break;
            }
        }

        if (!isDuplicate) {
            // Mark all keys as seen
            keys.forEach(key => seenKeys.add(key));
            deduplicated.push(result);
        }
    }

    // Second pass: resolve duplicate groups by quality score
    for (const [key, duplicates] of duplicateGroups.entries()) {
        if (duplicates.length > 0) {
            // Find the existing result with this key
            const existingIndex = deduplicated.findIndex(result => {
                return generateDeduplicationKeys(result).includes(key);
            });

            if (existingIndex >= 0) {
                // Include existing result in quality comparison
                duplicates.push(deduplicated[existingIndex]);

                // Sort by quality score (highest first)
                duplicates.sort((a, b) => calculateQualityScore(b) - calculateQualityScore(a));

                // Replace with highest quality result
                deduplicated[existingIndex] = duplicates[0];
            }
        }
    }

    return deduplicated;
}

/**
 * Debug information about deduplication process
 */
export function getDeduplicationInfo(results: PlatformSearchResult[]): {
    originalCount: number;
    deduplicatedCount: number;
    removedCount: number;
    duplicateKeys: Record<string, number>;
} {
    const original = results.length;
    const deduplicated = deduplicateResults(results);
    const duplicateKeys: Record<string, number> = {};

    // Count duplicate keys
    const allKeys = results.flatMap(r => generateDeduplicationKeys(r));
    const keyCounts = new Map<string, number>();

    allKeys.forEach(key => {
        keyCounts.set(key, (keyCounts.get(key) || 0) + 1);
    });

    keyCounts.forEach((count, key) => {
        if (count > 1) {
            duplicateKeys[key] = count;
        }
    });

    return {
        originalCount: original,
        deduplicatedCount: deduplicated.length,
        removedCount: original - deduplicated.length,
        duplicateKeys
    };
}
