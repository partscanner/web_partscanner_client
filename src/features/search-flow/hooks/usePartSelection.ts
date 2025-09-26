import { useCallback, useEffect } from 'react';
import { useSearchContext } from '../context/SearchProvider';
import { PlatformSearchService } from '../../../services/platform-search/service';
import { PlatformSearchResult } from '../../../services/platform-search/types';
import { partCategories } from '../constants/categories';
import { useDebouncedCallback } from '../../../utils/debounce';

export function usePartSelection() {
    const { state, dispatch } = useSearchContext();

    // Guard: if no vehicle info, navigate back to vehicle input
    useEffect(() => {
        if (!state.vehicleInfo) {
            dispatch({ type: 'SET_STEP', step: 'VEHICLE_INPUT' });
        }
    }, [state.vehicleInfo, dispatch]);

    // Category selection logic
    const selectCategory = useCallback((categoryId: string) => {
        dispatch({ type: 'SET_SELECTED_CATEGORY', id: categoryId });
        const category = partCategories.find(c => c.id === categoryId);
        if (category) {
            dispatch({ type: 'SET_PART_QUERY', value: category.name });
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

    // Internal search function (not debounced)
    const executeSearch = useCallback(async () => {
        const { selectedPlatforms, partQuery, vehicleInfo, searchResults } = state;

        if (!partQuery.trim()) return;
        if (!selectedPlatforms.length) return;

        // Set loading state and navigate to results
        dispatch({ type: 'SET_LOADING', value: true });
        dispatch({ type: 'SET_STEP', step: 'RESULTS' });
        dispatch({ type: 'SET_RESULTS', results: [] });
        dispatch({ type: 'RESET_PROGRESS' });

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

            // NEW: Single call to aggregated marketplace search
            // Backend handles all provider orchestration and OEM logic
            const allResults = await PlatformSearchService.searchAll(
                partQuery,
                vehicleInfo,
                onProgress
            );

            // Set final results
            dispatch({ type: 'SET_RESULTS', results: allResults });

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

    // Debounced search function for user interactions
    const searchAll = useDebouncedCallback(executeSearch, 300, [executeSearch]);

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
        canSearch: Boolean(state.partQuery.trim() && state.selectedPlatforms.length),
        categories: partCategories
    };
}
