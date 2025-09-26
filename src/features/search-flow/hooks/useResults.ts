import { useCallback, useState, useEffect } from 'react';
import { useSearchContext } from '../context/SearchProvider';
import { usePlatformSearch } from './usePlatformSearch';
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
    const { searchAllPlatforms, getPlatforms } = usePlatformSearch();
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
    const [enabledPlatforms, setEnabledPlatforms] = useState<Platform[]>([]);

    const platforms = getPlatforms();

    // Check if any results indicate OEM was optional (fallback search was used)
    const isOemOptional = state.searchResults.some(result =>
        result.additionalInfo?.oemOptional === true
    );

    // Load enabled platforms from backend
    useEffect(() => {
        const loadEnabledPlatforms = async () => {
            try {
                const enabled = await PlatformSearchService.getEnabledPlatforms();
                setEnabledPlatforms(enabled);
                
                // Initialize selected platforms with only enabled ones
                if (!state.selectedPlatforms.length && enabled.length > 0) {
                    dispatch({
                        type: 'SET_SELECTED_PLATFORMS',
                        ids: enabled.map(p => p.id)
                    });
                }
            } catch (error) {
                console.error('Failed to load enabled platforms:', error);
                // Fallback to all platforms if backend fails
                setEnabledPlatforms(platforms.filter(p => p.isActive));
                if (!state.selectedPlatforms.length) {
                    dispatch({
                        type: 'SET_SELECTED_PLATFORMS',
                        ids: platforms.filter(p => p.isActive).map(p => p.id)
                    });
                }
            }
        };

        loadEnabledPlatforms();
    }, [dispatch, platforms, state.selectedPlatforms.length]);

    const handleSearch = useCallback(async () => {
        if (!state.partQuery.trim() || !state.selectedPlatforms.length) return;

        dispatch({ type: 'SET_LOADING', value: true });
        dispatch({ type: 'RESET_PROGRESS' });

        try {
            const onPlatformComplete = (platformId: string, results: PlatformSearchResult[]) => {
                dispatch({
                    type: 'PATCH_PROGRESS',
                    platformId,
                    patch: { isSearching: false, isComplete: true, resultsCount: results.length }
                });

                if (results.length > 0) {
                    dispatch({ type: 'SET_RESULTS', results: [...state.searchResults, ...results] });
                }
            };

            const allResults = await searchAllPlatforms(
                state.selectedPlatforms,
                state.partQuery,
                state.vehicleInfo,
                onPlatformComplete,
                true // useOEMEnhancement
            );

            dispatch({ type: 'SET_RESULTS', results: allResults });
            dispatch({ type: 'SET_STEP', step: 'RESULTS' });
        } catch (error) {
            if (error instanceof Error && error.message === "NO_OEM_FOUND") {
                dispatch({ type: 'OEM_NOT_FOUND' });
            } else if (error instanceof Error && error.message === "NO_RESULTS_FOUND") {
                // Complete failure - no OEM and no fallback results
                dispatch({ type: 'SET_ERROR', message: 'No results found for this query. Try a different part name.' });
            } else {
                console.error('Search error:', error);
            }
        } finally {
            dispatch({ type: 'SET_LOADING', value: false });
        }
    }, [state.partQuery, state.selectedPlatforms, state.vehicleInfo, state.searchResults, dispatch, searchAllPlatforms]);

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
        // Only allow toggling enabled platforms
        const isEnabled = enabledPlatforms.some(p => p.id === platformId);
        if (!isEnabled) {
            console.warn(`Cannot toggle disabled platform: ${platformId}`);
            return;
        }

        const nextPlatforms = state.selectedPlatforms.includes(platformId)
            ? state.selectedPlatforms.filter(id => id !== platformId)
            : [...state.selectedPlatforms, platformId];

        dispatch({ type: 'SET_SELECTED_PLATFORMS', ids: nextPlatforms });
    }, [state.selectedPlatforms, enabledPlatforms, dispatch]);

    const goBack = useCallback(() => {
        dispatch({ type: 'SET_STEP', step: 'PART_SELECTION' });
    }, [dispatch]);

    const resetSearch = useCallback(() => {
        dispatch({ type: 'RESET_FLOW' });
    }, [dispatch]);

    const handleRefreshSearch = useCallback(() => {
        if (state.partQuery.trim()) {
            handleSearch();
        }
    }, [state.partQuery, handleSearch]);

    const goToInstallation = useCallback(() => {
        dispatch({ type: 'SET_STEP', step: 'INSTALLATION' });
    }, [dispatch]);

    return {
        platforms: enabledPlatforms.length > 0 ? enabledPlatforms : platforms, // Use enabled platforms if loaded
        sortOrder,
        isOemOptional,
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
