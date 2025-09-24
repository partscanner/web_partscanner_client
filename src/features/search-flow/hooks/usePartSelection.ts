import { useCallback, useEffect } from 'react';
import { useSearchContext } from '../context/SearchProvider';
import { usePlatformSearch } from './usePlatformSearch';
import { PlatformSearchResult } from '../../../services/platform-search/types';
import { partCategories } from '../constants/categories';
import { useDebouncedCallback } from '../../../utils/debounce';

export function usePartSelection() {
    const { state, dispatch } = useSearchContext();
    const { searchAllPlatforms } = usePlatformSearch();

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
            // Platform search completion callback
            const onPlatformComplete = (platformId: string, results: PlatformSearchResult[]) => {
                dispatch({
                    type: 'PATCH_PROGRESS',
                    platformId,
                    patch: { isSearching: false, isComplete: true, resultsCount: results.length }
                });

                // Add results incrementally
                if (results.length > 0) {
                    dispatch({ type: 'SET_RESULTS', results: [...searchResults, ...results] });
                }
            };

            // Execute search across all selected platforms with OEM enhancement
            const allResults = await searchAllPlatforms(
                selectedPlatforms,
                partQuery,
                vehicleInfo,
                onPlatformComplete,
                true // useOEMEnhancement
            );

            // Set final results
            dispatch({ type: 'SET_RESULTS', results: allResults });

        } catch (error) {
            console.error('Search error:', error);

            // Handle specific error cases
            if (error instanceof Error && error.message === "NO_OEM_FOUND") {
                dispatch({ type: 'OEM_NOT_FOUND' });
            } else {
                dispatch({
                    type: 'SET_ERROR',
                    message: 'Search failed. Please try again.'
                });
            }
        } finally {
            dispatch({ type: 'SET_LOADING', value: false });
        }
    }, [state, dispatch, searchAllPlatforms]);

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
