import React from 'react';
import { Platform } from '../../../services/platform-search/types';
import { FiltersState } from '../context/searchTypes';
import PlatformProgressIndicator from './PlatformProgressIndicator';
// import PlatformSelector from './PlatformSelector';
// import ResultsSorting from './ResultsSorting';

interface ProgressEntry {
    isSearching: boolean;
    isComplete: boolean;
    resultsCount: number;
    error?: string;
}

interface ResultsControlsProps {
    platforms: Platform[];
    selectedPlatforms: string[];
    searchProgress: Record<string, ProgressEntry>;
    filters: FiltersState;
    sortOrder: 'asc' | 'desc';
    resultsCount: number;
    isLoading: boolean;
    onTogglePlatform: (platformId: string) => void;
    onSortChange: (sortBy: 'price' | 'rating' | 'delivery' | 'platform') => void;
    onSortOrderChange: (order: 'asc' | 'desc') => void;
    onRefresh: () => void;
}

export default function ResultsControls({
    platforms,
    selectedPlatforms,
    searchProgress,
    filters,
    sortOrder,
    resultsCount,
    isLoading,
    onTogglePlatform,
    onSortChange,
    onSortOrderChange,
    onRefresh
}: ResultsControlsProps) {
    return (
        <>
            {/* Platform Progress */}
            <PlatformProgressIndicator
                platforms={platforms}
                selectedPlatforms={selectedPlatforms}
                searchProgress={searchProgress}
            />

            {/* Platform Selection */}
            {/* <PlatformSelector
                platforms={platforms}
                selectedPlatforms={selectedPlatforms}
                searchProgress={searchProgress}
                onTogglePlatform={onTogglePlatform}
            /> */}

            {/* Sorting Controls */}
            {/* <div className="mb-6">
                <ResultsSorting
                    sortBy={filters.sortBy}
                    sortOrder={sortOrder}
                    resultsCount={resultsCount}
                    isLoading={isLoading}
                    onSortChange={onSortChange}
                    onSortOrderChange={onSortOrderChange}
                    onRefresh={onRefresh}
                />
            </div> */}
        </>
    );
}
