import { useCallback, useState, useEffect } from 'react';
import { useSearchContext } from '../context/SearchProvider';
import { PlatformSearchResult, Platform } from '../../../services/platform-search/types';
import { PlatformSearchService } from '../../../services/platform-search/service';

// Utility function for sorting results
function sortResults(
    results: PlatformSearchResult[],
    sortBy: 'price' | 'rating' | 'delivery' | 'platform',
    sortOrder: 'asc' | 'desc' = 'asc'
) {
    return [...results].sort((a, b) => {
        let comparison = 0;

        switch (sortBy) {
            case 'price':
                comparison = (a.priceValue || 0) - (b.priceValue || 0);
                break;
            case 'rating':
                comparison = (a.sellerRating || 0) - (b.sellerRating || 0);
                break;
            case 'delivery':
                // Prioritize shorter delivery times
                if (a.deliveryEstimate && b.deliveryEstimate) {
                    comparison = a.deliveryEstimate.localeCompare(b.deliveryEstimate);
                }
                break;
            case 'platform':
                comparison = a.source.localeCompare(b.source);
                break;
            default:
                return 0;
        }

        return sortOrder === 'desc' ? -comparison : comparison;
    });
}

export function useResults() {
    const { state, dispatch } = useSearchContext();
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

    // Use platforms directly from service (backend handles enabled/disabled logic)
    const platforms = PlatformSearchService.getPlatforms();

    // OEM logic removed - all searches go through aggregated endpoint

    // Initialize selected platforms (backend will handle enabled/disabled filtering)
    useEffect(() => {
        if (!state.selectedPlatforms.length) {
            dispatch({
                type: 'SET_SELECTED_PLATFORMS',
                ids: platforms.filter(p => p.isActive).map(p => p.id)
            });
        }
    }, [dispatch, platforms, state.selectedPlatforms.length]);

    const handleSearch = useCallback(async () => {
        // String-safe trim check
        const safeQuery = String(state.partQuery || '').trim();
        if (!safeQuery) return;

        // Clear previous results before fresh search
        dispatch({ type: 'SET_RESULTS', results: [] });
        dispatch({ type: 'RESET_PROGRESS' });
        dispatch({ type: 'SET_LOADING', value: true });

        try {
            // Progress callback for UI updates
            const onProgress = (summary: { [provider: string]: number }) => {
                // Update progress for each provider
                Object.entries(summary).forEach(([providerId, count]) => {
                    dispatch({
                        type: 'PATCH_PROGRESS',
                        platformId: providerId,
                        patch: { isSearching: false, isComplete: true, resultsCount: count }
                    });
                });
            };

            // NEW: Single call to aggregated marketplace search returning full response
            // Backend handles all provider orchestration, VIN privacy, and filtering
            const searchResponse = await PlatformSearchService.searchMarketplaces(
                safeQuery,
                state.vehicleInfo
            );

            // Update progress based on response
            if (searchResponse.results) {
                const providerCounts = {
                    amazon: searchResponse.results.amazon?.length || 0,
                    ebay: searchResponse.results.ebay?.length || 0,
                    temu: searchResponse.results.temu?.length || 0,
                    aliexpress: searchResponse.results.aliexpress?.length || 0,
                    madeinchina: searchResponse.results.madeinchina?.length || 0
                };
                onProgress(providerCounts);
            }

            // Store full response in new format
            dispatch({ type: 'SET_SEARCH_RESPONSE', response: searchResponse });
            dispatch({ type: 'SET_STEP', step: 'RESULTS' });

        } catch (error) {
            console.error('Marketplace search error:', error);

            // Preserve backend error message which includes request ID for debugging
            const errorMessage = error instanceof Error ? error.message : 'Search failed';

            // Check if error contains a request ID for better UX
            const hasRequestId = errorMessage.includes('Ref:');
            const userMessage = hasRequestId
                ? `Search failed. ${errorMessage}`
                : 'No results found for this query. Please try a different part name or check your vehicle information.';

            dispatch({
                type: 'SET_ERROR',
                message: userMessage
            });

        } finally {
            dispatch({ type: 'SET_LOADING', value: false });
        }
    }, [state.partQuery, state.vehicleInfo, dispatch]);

    const handleSortChange = useCallback((sortBy: 'price' | 'rating' | 'delivery' | 'platform') => {
        dispatch({ type: 'SET_FILTERS', filters: { sortBy } });
        const sortedResults = sortResults(state.searchResults, sortBy, sortOrder);
        dispatch({ type: 'SET_RESULTS', results: sortedResults });
    }, [state.searchResults, sortOrder, dispatch]);

    const handleSortOrderChange = useCallback((newOrder: 'asc' | 'desc') => {
        setSortOrder(newOrder);
        const sortedResults = sortResults(state.searchResults, state.filters.sortBy, newOrder);
        dispatch({ type: 'SET_RESULTS', results: sortedResults });
    }, [state.searchResults, state.filters.sortBy, dispatch]);

    const togglePlatform = useCallback((platformId: string) => {
        // Backend handles enabled/disabled logic, so allow all toggles
        // Actual filtering happens at search time
        const nextPlatforms = state.selectedPlatforms.includes(platformId)
            ? state.selectedPlatforms.filter(id => id !== platformId)
            : [...state.selectedPlatforms, platformId];

        dispatch({ type: 'SET_SELECTED_PLATFORMS', ids: nextPlatforms });
    }, [state.selectedPlatforms, dispatch]);

    const goBack = useCallback(() => {
        dispatch({ type: 'SET_STEP', step: 'PART_SELECTION' });
    }, [dispatch]);

    const resetSearch = useCallback(() => {
        dispatch({ type: 'RESET_FLOW' });
    }, [dispatch]);

    const handleRefreshSearch = useCallback(() => {
        const safeQuery = String(state.partQuery || '').trim();
        if (safeQuery) {
            handleSearch();
        }
    }, [state.partQuery, handleSearch]);

    const goToInstallation = useCallback(() => {
        dispatch({ type: 'SET_STEP', step: 'INSTALLATION' });
    }, [dispatch]);

    return {
        platforms,
        sortOrder,
        isOemOptional: false, // Always false - no OEM logic on client
        handleSearch,
        handleSortChange,
        handleSortOrderChange,
        togglePlatform,
        goBack,
        resetSearch,
        handleRefreshSearch,
        goToInstallation
    };
}
