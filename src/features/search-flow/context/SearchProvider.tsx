import React from 'react';
import { searchReducer, initialState, type Action } from './searchReducer';
import type { SearchState } from './searchTypes';
import { PlatformSearchService, setPlatformDebugLogger } from '../../../services/platformSearchService';
import { loadStateFromStorage, usePersistence } from './persistence';

const SearchContext = React.createContext<{ state: SearchState; dispatch: React.Dispatch<Action>; }>(null!);

export function SearchProvider({ children }: { children: React.ReactNode }) {
  // Initialize state with persisted data if available
  const getInitialState = (): SearchState => {
    const persistedState = loadStateFromStorage();
    if (persistedState) {
      return { ...initialState, ...persistedState };
    }
    return initialState;
  };

  const [state, dispatch] = React.useReducer(searchReducer, getInitialState());

  // Auto-persist state changes
  usePersistence(state);

  // Initialize platforms and debug logger on mount
  React.useEffect(() => {
    const platforms = PlatformSearchService.getPlatforms();

    // Only set platforms if they haven't been persisted
    if (state.selectedPlatforms.length === 0) {
      dispatch({
        type: 'SET_SELECTED_PLATFORMS',
        ids: platforms.filter(p => p.isActive).map(p => p.id)
      });
    }

    // Debug logger
    const addLog = (message: string) => console.log(message);
    setPlatformDebugLogger(addLog);
  }, [state.selectedPlatforms.length]);

  return (
    <SearchContext.Provider value={{ state, dispatch }}>
      {children}
    </SearchContext.Provider>
  );
}

export const useSearchContext = () => React.useContext(SearchContext);
