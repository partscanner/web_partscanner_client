/**
 * Search Debug Logging Utilities
 * 
 * Provides detailed search logging for debugging and optimization,
 * controlled by FRONT_DEBUG_SEARCH flag.
 */

import { isSearchDebugEnabled } from '../config/flags';
import { PlatformSearchResult } from '../services/platform-search/types';

interface SearchLogEntry {
    timestamp: number;
    platformId: string;
    query: string;
    originalQuery?: string;
    vehicleContext?: any;
    resultsCount: number;
    searchMethod?: string;
    executionTime?: number;
    error?: string;
}

class SearchDebugLogger {
    private logs: SearchLogEntry[] = [];
    private readonly maxLogs = 100; // Keep last 100 search operations

    /**
     * Log a platform search operation
     */
    logPlatformSearch(
        platformId: string,
        query: string,
        resultsCount: number,
        options: {
            originalQuery?: string;
            vehicleContext?: any;
            searchMethod?: string;
            executionTime?: number;
            error?: string;
        } = {}
    ): void {
        if (!isSearchDebugEnabled()) {
            return;
        }

        const logEntry: SearchLogEntry = {
            timestamp: Date.now(),
            platformId,
            query,
            resultsCount,
            ...options
        };

        // Add to internal log
        this.logs.push(logEntry);

        // Keep only recent logs
        if (this.logs.length > this.maxLogs) {
            this.logs = this.logs.slice(-this.maxLogs);
        }

        // Console output
        const method = options.searchMethod || 'standard';
        const timing = options.executionTime ? ` (${options.executionTime}ms)` : '';
        const errorInfo = options.error ? ` ERROR: ${options.error}` : '';

        if (options.error) {
            console.error(`🔍 [SEARCH] ${platformId.toUpperCase()}: "${query}" → ${resultsCount} results [${method}]${timing} ${errorInfo}`);
        } else {
            console.info(`🔍 [SEARCH] ${platformId.toUpperCase()}: "${query}" → ${resultsCount} results [${method}]${timing}`);
        }

        // Log vehicle context if available (sanitized)
        if (options.vehicleContext && options.originalQuery !== query) {
            const sanitizedVehicle = {
                manufacturer: options.vehicleContext.manufacturer,
                model: options.vehicleContext.model,
                year: options.vehicleContext.year,
                // Don't log VIN or other sensitive data
            };
            console.debug(`  📋 Vehicle context:`, sanitizedVehicle);
            console.debug(`  🔄 Query transformation: "${options.originalQuery}" → "${query}"`);
        }
    }

    /**
     * Log query transformation details
     */
    logQueryTransformation(
        originalQuery: string,
        finalQuery: string,
        transformationType: string,
        details?: any
    ): void {
        if (!isSearchDebugEnabled()) {
            return;
        }

        console.debug(`🔄 [QUERY] ${transformationType}: "${originalQuery}" → "${finalQuery}"`, details);
    }

    /**
     * Log result deduplication
     */
    logDeduplication(
        originalCount: number,
        finalCount: number,
        duplicatesInfo?: Record<string, number>
    ): void {
        if (!isSearchDebugEnabled()) {
            return;
        }

        const removedCount = originalCount - finalCount;
        if (removedCount > 0) {
            console.info(`🔗 [DEDUP] Removed ${removedCount} duplicates (${originalCount} → ${finalCount})`);
            if (duplicatesInfo && Object.keys(duplicatesInfo).length > 0) {
                console.debug('  📊 Duplicate patterns:', duplicatesInfo);
            }
        }
    }

    /**
     * Log search session summary
     */
    logSearchSummary(
        totalResults: PlatformSearchResult[],
        platformCounts: Record<string, number>,
        totalTime: number
    ): void {
        if (!isSearchDebugEnabled()) {
            return;
        }

        console.group(`📈 [SEARCH SUMMARY] ${totalResults.length} total results (${totalTime}ms)`);

        // Platform breakdown
        Object.entries(platformCounts).forEach(([platform, count]) => {
            const percentage = totalResults.length > 0 ? Math.round((count / totalResults.length) * 100) : 0;
            console.info(`  ${platform}: ${count} results (${percentage}%)`);
        });

        // Quality metrics
        const withImages = totalResults.filter(r => r.image).length;
        const withPrices = totalResults.filter(r => r.priceValue).length;
        const oemMatches = totalResults.filter(r => r.isMatch === true).length;
        const highConfidence = totalResults.filter(r => r.confidence && r.confidence > 0.8).length;

        console.info('  📊 Quality metrics:');
        console.info(`    Images: ${withImages}/${totalResults.length} (${Math.round(withImages / totalResults.length * 100)}%)`);
        console.info(`    Prices: ${withPrices}/${totalResults.length} (${Math.round(withPrices / totalResults.length * 100)}%)`);
        console.info(`    OEM matches: ${oemMatches}/${totalResults.length} (${Math.round(oemMatches / totalResults.length * 100)}%)`);
        console.info(`    High confidence: ${highConfidence}/${totalResults.length} (${Math.round(highConfidence / totalResults.length * 100)}%)`);

        console.groupEnd();
    }

    /**
     * Get search history for debugging
     */
    getSearchHistory(): SearchLogEntry[] {
        return [...this.logs];
    }

    /**
     * Get platform performance statistics
     */
    getPlatformStats(): Record<string, {
        searches: number;
        totalResults: number;
        averageResults: number;
        averageTime: number;
        errorRate: number;
    }> {
        if (!isSearchDebugEnabled()) {
            return {};
        }

        const stats: Record<string, any> = {};

        this.logs.forEach(log => {
            if (!stats[log.platformId]) {
                stats[log.platformId] = {
                    searches: 0,
                    totalResults: 0,
                    totalTime: 0,
                    errors: 0,
                    times: []
                };
            }

            const platformStats = stats[log.platformId];
            platformStats.searches++;
            platformStats.totalResults += log.resultsCount;

            if (log.executionTime) {
                platformStats.totalTime += log.executionTime;
                platformStats.times.push(log.executionTime);
            }

            if (log.error) {
                platformStats.errors++;
            }
        });

        // Calculate averages
        Object.keys(stats).forEach(platformId => {
            const s = stats[platformId];
            s.averageResults = s.searches > 0 ? Math.round(s.totalResults / s.searches) : 0;
            s.averageTime = s.times.length > 0 ? Math.round(s.totalTime / s.times.length) : 0;
            s.errorRate = s.searches > 0 ? Math.round((s.errors / s.searches) * 100) : 0;

            // Clean up intermediate calculations
            delete s.totalTime;
            delete s.errors;
            delete s.times;
        });

        return stats;
    }

    /**
     * Clear search history
     */
    clearHistory(): void {
        this.logs = [];
    }
}

// Export singleton instance
export const searchDebugLogger = new SearchDebugLogger();

/**
 * Simple performance timer utility
 */
export class SearchTimer {
    private startTime: number;
    private endTime?: number;

    constructor() {
        this.startTime = performance.now();
    }

    /**
     * Stop timer and return elapsed time in milliseconds
     */
    stop(): number {
        this.endTime = performance.now();
        return Math.round(this.endTime - this.startTime);
    }

    /**
     * Get elapsed time without stopping timer
     */
    elapsed(): number {
        return Math.round(performance.now() - this.startTime);
    }
}

/**
 * Convenience function to time a search operation
 */
export async function timeSearchOperation<T>(
    operation: () => Promise<T>,
    onComplete?: (time: number, result: T) => void
): Promise<T> {
    const timer = new SearchTimer();

    try {
        const result = await operation();
        const time = timer.stop();

        onComplete?.(time, result);

        return result;
    } catch (error) {
        const time = timer.stop();

        if (isSearchDebugEnabled()) {
            console.error(`⏱️ [TIMER] Operation failed after ${time}ms:`, error);
        }

        throw error;
    }
}
