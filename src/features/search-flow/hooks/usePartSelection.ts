import { useCallback, useEffect } from 'react';
import { useSearchContext } from '../context/SearchProvider';
import { PlatformSearchService } from '../../../services/platform-search/service';
import { PlatformSearchResult } from '../../../services/platform-search/types';
import { partCategories } from '../constants/categories';

export function usePartSelection() {
    const { state, dispatch } = useSearchContext();

    // Guard: if no vehicle info, navigate back to vehicle input
    useEffect(() => {
        if (!state.vehicleInfo) {
            dispatch({ type: 'SET_STEP', step: 'VEHICLE_INPUT' });
        }
    }, [state.vehicleInfo, dispatch]);

    // Category selection logic
    const selectCategory = useCallback((categoryId: string, categoryLabel: string) => {
        dispatch({ type: 'SET_SELECTED_CATEGORY', id: categoryId });
        // Use the translated label directly from the component
        const safeCategoryLabel = String(categoryLabel || '').trim();
        if (safeCategoryLabel) {
            dispatch({ type: 'SET_PART_QUERY', value: safeCategoryLabel });
        }
    }, [dispatch]);

    // Part query update
    const updatePartQuery = useCallback((query: string) => {
        dispatch({ type: 'SET_PART_QUERY', value: query });
    }, [dispatch]);

    // Navigation actions
    const goBack = useCallback(() => {
        dispatch({ type: 'SET_STEP', step: 'VEHICLE_INPUT' });
    }, [dispatch]);

    // Clear error state
    const clearError = useCallback(() => {
        dispatch({ type: 'CLEAR_ERROR' });
    }, [dispatch]);

    // Fresh search function - always makes new request
    const executeSearch = useCallback(async () => {
        const { selectedPlatforms, partQuery, vehicleInfo } = state;

        // String-safe trim check
        const safeQuery = String(partQuery || '').trim();
        if (!safeQuery) return;
        if (!selectedPlatforms.length) return;

        // Clear previous results and set loading state - fresh search every time
        dispatch({ type: 'SET_RESULTS', results: [] });
        dispatch({ type: 'RESET_PROGRESS' });
        dispatch({ type: 'SET_LOADING', value: true });
        dispatch({ type: 'SET_STEP', step: 'RESULTS' });

        // Initialize progress tracking for each platform
        selectedPlatforms.forEach(platformId => {
            dispatch({
                type: 'PATCH_PROGRESS',
                platformId,
                patch: { isSearching: true, isComplete: false, resultsCount: 0 }
            });
        });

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
            // Backend handles all provider orchestration and OEM logic
            const searchResponse = await PlatformSearchService.searchMarketplaces(
                safeQuery,
                vehicleInfo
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

        } catch (error) {
            console.error('Marketplace search error:', error);
            
            // Preserve backend error message which includes request ID for debugging
            const errorMessage = error instanceof Error ? error.message : 'Search failed';
            
            // Check if error contains a request ID for better UX
            const hasRequestId = errorMessage.includes('Ref:');
            const userMessage = hasRequestId 
                ? `Search failed. ${errorMessage}` 
                : 'Search failed. Please try a different part name or check your vehicle information.';
            
            dispatch({
                type: 'SET_ERROR',
                message: userMessage
            });
        } finally {
            dispatch({ type: 'SET_LOADING', value: false });
        }
    }, [state, dispatch]);

    // Direct search function - no debouncing, fresh request every time
    const searchAll = executeSearch;

    // Return stable, typed interface
    return {
        // State
        vehicleInfo: state.vehicleInfo,
        selectedCategoryId: state.selectedCategoryId,
        partQuery: state.partQuery,
        isLoading: state.isLoading,
        errorMessage: state.errorMessage,
        selectedPlatforms: state.selectedPlatforms,

        // Actions
        selectCategory,
        updatePartQuery,
        searchAll,
        goBack,
        clearError,

        // Computed values
        canSearch: Boolean(String(state.partQuery || '').trim() && state.selectedPlatforms.length),
        categories: partCategories
    };
}
