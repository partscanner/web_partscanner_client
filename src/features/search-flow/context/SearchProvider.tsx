import React from 'react';
import { searchReducer, initialState, type Action } from './searchReducer';
import type { SearchState } from './searchTypes';
import { PlatformSearchService, setPlatformDebugLogger } from '../../../services/platformSearchService';

const SearchContext = React.createContext<{ state: SearchState; dispatch: React.Dispatch<Action>; }>(null!);

export function SearchProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = React.useReducer(searchReducer, initialState);

  // Inicializar plataformas activas al montar
  React.useEffect(() => {
    const platforms = PlatformSearchService.getPlatforms();
    dispatch({
      type: 'SET_SELECTED_PLATFORMS',
      ids: platforms.filter(p => p.isActive).map(p => p.id)
    });

    // Debug logger simple (igual que en tu App original)
    const addLog = (message: string) => console.log(message);
    setPlatformDebugLogger(addLog);
  }, []);

  return (
    <SearchContext.Provider value={{ state, dispatch }}>
      {children}
    </SearchContext.Provider>
  );
}

export const useSearchContext = () => React.useContext(SearchContext);
