// Persistence utilities for SearchContext state
import { SearchState } from './searchTypes';

const STORAGE_KEY = 'carPartsSearcher_searchState';

// Fields that should be persisted (excluding sensitive inputs)
const PERSISTABLE_FIELDS: (keyof SearchState)[] = [
    // 'vehicleNumber', // ❌ Do not persist vehicle input (privacy)
    'vehicleInfo',    // ✅ Persist resolved vehicle data
    // 'partQuery',   // ❌ Do not persist part search input (UX requirement)
    'selectedCategoryId',
    'selectedPlatforms',
    'filters'
];

// Fields that should NOT be persisted (session-only) - for documentation
// const TRANSIENT_FIELDS: (keyof SearchState)[] = [
//   'searchResults', 'searchProgress', 'isLoading', 'vehicleValidation',
//   'selectedPart', 'installationServices', 'errorMessage'
// ];

export function saveStateToStorage(state: SearchState): void {
    try {
        const persistableState: Partial<SearchState> = {};

        PERSISTABLE_FIELDS.forEach(field => {
            persistableState[field] = state[field];
        });

        // Add timestamp for cache validation (optional)
        const stateWithMeta = {
            ...persistableState,
            _timestamp: Date.now(),
            _version: '1.0'
        };

        localStorage.setItem(STORAGE_KEY, JSON.stringify(stateWithMeta));
    } catch (error) {
        console.warn('Failed to save search state to localStorage:', error);
    }
}

export function loadStateFromStorage(): Partial<SearchState> | null {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (!stored) return null;

        const parsed = JSON.parse(stored);

        // Check version compatibility (optional)
        if (parsed._version !== '1.0') {
            console.warn('Search state version mismatch, clearing cache');
            clearStoredState();
            return null;
        }

        // Check if data is too old (optional - expire after 24 hours)
        const maxAge = 24 * 60 * 60 * 1000; // 24 hours
        if (parsed._timestamp && Date.now() - parsed._timestamp > maxAge) {
            console.info('Search state expired, clearing cache');
            clearStoredState();
            return null;
        }

        // Remove metadata fields
        const { _timestamp: timestamp, _version, ...state } = parsed;
        // timestamp used for validation above

        return state as Partial<SearchState>;
    } catch (error) {
        console.warn('Failed to load search state from localStorage:', error);
        clearStoredState();
        return null;
    }
}

export function clearStoredState(): void {
    try {
        localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
        console.warn('Failed to clear stored search state:', error);
    }
}

// Hook to automatically persist state changes
export function usePersistence(state: SearchState): void {
    React.useEffect(() => {
        // Debounce state saving to avoid excessive localStorage writes
        const timeoutId = setTimeout(() => {
            saveStateToStorage(state);
        }, 500);

        return () => clearTimeout(timeoutId);
    }, [
        // state.vehicleNumber, // ❌ Excluded from persistence
        state.vehicleInfo,      // ✅ Persist resolved vehicle data
        // state.partQuery,     // ❌ Excluded from persistence
        state.selectedCategoryId,
        state.selectedPlatforms,
        state.filters
    ]);
}

// Import React for useEffect
import React from 'react';
