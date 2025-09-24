import { useCallback, useRef } from 'react';
import { PlatformSearchService } from '../../../services/platform-search/service';
import { PlatformSearchResult } from '../../../services/platform-search/types';
import { SingleFlight, useDebouncedCallback } from '../../../utils/debounce';
import { deduplicateResults, getDeduplicationInfo } from '../../../utils/resultDeduplication';
import { searchDebugLogger, timeSearchOperation } from '../../../utils/searchDebug';
import { buildCleanEnglishQuery, buildPlatformOptimizedQuery } from '../../../utils/searchHygiene';

export function usePlatformSearch() {
    const singleFlightRef = useRef(new SingleFlight<PlatformSearchResult[]>());

    const searchAllPlatforms = useCallback(async (
        selectedPlatformIds: string[],
        query: string,
        vehicleInfo?: any,
        onPlatformComplete?: (platformId: string, results: PlatformSearchResult[]) => void,
        useOEMEnhancement = false
    ): Promise<PlatformSearchResult[]> => {
        // Create unique key for single-flight protection
        const searchKey = `${selectedPlatformIds.join(',')}-${query}-${useOEMEnhancement}`;

        return singleFlightRef.current.execute(searchKey, async () => {
            const searchStartTime = performance.now();

            try {
                // Enhanced platform completion callback with logging and deduplication
                const enhancedOnPlatformComplete = (platformId: string, results: PlatformSearchResult[]) => {
                    // Deduplicate results for this platform
                    const deduplicatedResults = deduplicateResults(results);
                    const dedupInfo = getDeduplicationInfo(results);

                    if (dedupInfo.removedCount > 0) {
                        searchDebugLogger.logDeduplication(
                            dedupInfo.originalCount,
                            dedupInfo.deduplicatedCount,
                            dedupInfo.duplicateKeys
                        );
                    }

                    // Call original callback with deduplicated results
                    onPlatformComplete?.(platformId, deduplicatedResults);
                };

                const allResults = await PlatformSearchService.searchAllPlatforms(
                    selectedPlatformIds,
                    query,
                    vehicleInfo,
                    enhancedOnPlatformComplete,
                    useOEMEnhancement
                );

                // Final deduplication across all platforms
                const finalResults = deduplicateResults(allResults);
                const finalDedupInfo = getDeduplicationInfo(allResults);

                if (finalDedupInfo.removedCount > 0) {
                    searchDebugLogger.logDeduplication(
                        finalDedupInfo.originalCount,
                        finalDedupInfo.deduplicatedCount,
                        finalDedupInfo.duplicateKeys
                    );
                }

                // Log search summary
                const searchTime = Math.round(performance.now() - searchStartTime);
                const platformCounts = selectedPlatformIds.reduce((counts, platformId) => {
                    counts[platformId] = finalResults.filter(r => r.source === platformId).length;
                    return counts;
                }, {} as Record<string, number>);

                searchDebugLogger.logSearchSummary(finalResults, platformCounts, searchTime);

                return finalResults;
            } catch (error) {
                console.error('Error searching platforms:', error);
                throw error;
            }
        });
    }, []);

    const searchInPlatform = useCallback(async (
        platformId: string,
        query: string,
        vehicleInfo?: any
    ): Promise<PlatformSearchResult[]> => {
        const searchKey = `single-${platformId}-${query}`;

        return singleFlightRef.current.execute(searchKey, async () => {
            // Build optimized query for the platform
            const optimizedQuery = buildPlatformOptimizedQuery(query, platformId, vehicleInfo);

            return timeSearchOperation(
                () => PlatformSearchService.searchInPlatform(platformId, optimizedQuery, vehicleInfo),
                (executionTime, results) => {
                    searchDebugLogger.logPlatformSearch(
                        platformId,
                        optimizedQuery,
                        results.length,
                        {
                            originalQuery: query,
                            vehicleContext: vehicleInfo,
                            searchMethod: 'standard',
                            executionTime
                        }
                    );
                }
            );
        });
    }, []);

    const searchWithOEMEnhancement = useCallback(async (
        platformId: string,
        query: string,
        vehicleInfo?: any
    ): Promise<PlatformSearchResult[]> => {
        const searchKey = `oem-${platformId}-${query}`;

        return singleFlightRef.current.execute(searchKey, async () => {
            // Build clean English query for better OEM results
            const cleanQuery = buildCleanEnglishQuery(query, vehicleInfo);

            return timeSearchOperation(
                () => PlatformSearchService.searchWithOEMEnhancement(platformId, cleanQuery, vehicleInfo),
                (executionTime, results) => {
                    const searchMethod = results.some(r => r.additionalInfo?.oemPartNumber)
                        ? 'OEM enhanced'
                        : results.some(r => r.additionalInfo?.oemOptional)
                            ? 'OEM fallback'
                            : 'OEM failed';

                    searchDebugLogger.logPlatformSearch(
                        platformId,
                        cleanQuery,
                        results.length,
                        {
                            originalQuery: query,
                            vehicleContext: vehicleInfo,
                            searchMethod,
                            executionTime
                        }
                    );
                }
            ).catch(error => {
                searchDebugLogger.logPlatformSearch(
                    platformId,
                    cleanQuery,
                    0,
                    {
                        originalQuery: query,
                        vehicleContext: vehicleInfo,
                        searchMethod: 'OEM enhanced',
                        error: error instanceof Error ? error.message : 'Unknown error'
                    }
                );
                throw error;
            });
        });
    }, []);

    const getPlatforms = useCallback(() => {
        return PlatformSearchService.getPlatforms();
    }, []);

    const getVehicleImage = useCallback((vehicleInfo: any): string => {
        return PlatformSearchService.getVehicleImageForDisplay(vehicleInfo);
    }, []);

    return {
        searchAllPlatforms,
        searchInPlatform,
        searchWithOEMEnhancement,
        getPlatforms,
        getVehicleImage
    };
}
