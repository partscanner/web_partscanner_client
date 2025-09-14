import React from 'react';
import {
  ArrowRight,
  RefreshCw,
  Zap,
  Loader2,
  CheckCircle,
  Search as SearchIcon,
  SortAsc,
  SortDesc,
} from 'lucide-react';

import { useSearchContext } from '../context/SearchProvider';
import { PlatformSearchService } from "../../../services/platform-search/service";
import { PlatformSearchResult, Platform } from '../../../services/platform-search/types';
import VehicleHeroCard from '../components/VehicleHeroCard';
import ResultCard from '../components/ResultCard';

/**
 * Sorts search results by specified criteria with ascending/descending order
 */
function sortResults(results: PlatformSearchResult[], sortBy: 'price' | 'rating' | 'delivery' | 'platform', sortOrder: 'asc' | 'desc' = 'asc') {
  return [...results].sort((a, b) => {
    let comparison = 0;
    
    switch (sortBy) {
      case 'price': 
        comparison = a.price - b.price;
        break;
      case 'rating': 
        comparison = (a.rating || 0) - (b.rating || 0);
        break;
      case 'delivery': 
        // Prioritize in-stock items, then sort by delivery time
        if (a.inStock !== b.inStock) {
          comparison = a.inStock ? -1 : 1;
        } else {
          comparison = a.deliveryTime.localeCompare(b.deliveryTime);
        }
        break;
      case 'platform': 
        comparison = a.platform.localeCompare(b.platform);
        break;
      default: 
        return 0;
    }
    
    return sortOrder === 'desc' ? -comparison : comparison;
  });
}

/**
 * Search results page with enhanced card layout and sorting functionality
 * Features equal-height cards, platform identification, and responsive design
 */
export default function Results() {
  const { state, dispatch } = useSearchContext();
  const { selectedPlatforms, searchProgress, isLoading, searchResults, partQuery, vehicleInfo, filters, errorMessage } = state;
  
  const [sortOrder, setSortOrder] = React.useState<'asc' | 'desc'>('asc');
  const platforms: Platform[] = PlatformSearchService.getPlatforms();

  // Initialize selected platforms on component mount
  React.useEffect(() => {
    if (!state.selectedPlatforms.length) {
      dispatch({
        type: 'SET_SELECTED_PLATFORMS',
        ids: platforms.filter(p => p.isActive).map(p => p.id)
      });
    }
  }, []);

  const goBack = () => dispatch({ type: 'SET_STEP', step: 'PART_SELECTION' });
  const resetSearch = () => dispatch({ type: 'RESET_FLOW' });

  const handleRefreshSearch = () => {
    if (state.partQuery.trim()) {
      handleSearch();
    }
  };

  const togglePlatform = (platformId: string) => {
    const next = state.selectedPlatforms.includes(platformId)
      ? state.selectedPlatforms.filter(id => id !== platformId)
      : [...state.selectedPlatforms, platformId];
    dispatch({ type: 'SET_SELECTED_PLATFORMS', ids: next });
  };

  const handleSearch = async () => {
    if (!state.partQuery.trim()) return;

    dispatch({ type: 'SET_LOADING', value: true });
    dispatch({ type: 'SET_RESULTS', results: [] });

    try {
      const allResults = await PlatformSearchService.searchAllPlatforms(
        selectedPlatforms,
        state.partQuery,
        state.vehicleInfo,
        (platformId, results) => {
          dispatch({
            type: 'PATCH_PROGRESS',
            platformId,
            patch: { isSearching: false, isComplete: true, resultsCount: results.length }
          });
          dispatch({
            type: 'SET_RESULTS',
            results: sortResults([...state.searchResults, ...results], filters.sortBy, sortOrder)
          });
        },
        true
      );

      dispatch({ type: 'SET_RESULTS', results: sortResults(allResults, filters.sortBy, sortOrder) });
    } catch (e) {
      console.error('Search failed:', e);
    } finally {
      dispatch({ type: 'SET_LOADING', value: false });
    }
  };

  // Execute search when component mounts
  React.useEffect(() => {
    handleSearch();
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button onClick={goBack} className="flex items-center text-gray-600 hover:text-gray-800 transition-colors">
          <ArrowRight className="w-5 h-5 ml-1" /> חזור לבחירת חלק
        </button>

        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            תוצאות חיפוש עבור "{partQuery}"
          </h1>
          {vehicleInfo && (
            <p className="text-lg text-gray-600">
              {vehicleInfo.manufacturer} {vehicleInfo.model} {vehicleInfo.sub_model ? `${vehicleInfo.sub_model} ` : ''}({vehicleInfo.year})
            </p>
          )}
        </div>

        <button onClick={resetSearch} className="text-gray-600 hover:text-gray-800 transition-colors">
          חיפוש חדש
        </button>
      </div>

      {/* HERO del vehículo */}
      {vehicleInfo && (
        <VehicleHeroCard vehicleInfo={vehicleInfo} />
      )}

      {/* Search Progress */}
      {isLoading && Object.keys(searchProgress).length > 0 && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <Zap className="w-5 h-5 ml-2 text-blue-600" /> מחפש בפלטפורמות...
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {selectedPlatforms.map(pid => {
              const platform = platforms.find(p => p.id === pid);
              const progress = searchProgress[pid];
              if (!platform || !progress) return null;
              return (
                <div
                  key={pid}
                  className={`p-4 rounded-lg border-2 transition-all ${progress.isComplete
                    ? 'border-green-200 bg-green-50'
                    : progress.isSearching
                      ? 'border-blue-200 bg-blue-50'
                      : 'border-gray-200 bg-gray-50'
                    }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2 space-x-reverse">
                      <span className="text-lg">{platform.logo}</span>
                      <span className="font-medium text-sm">{platform.name}</span>
                    </div>
                    {progress.isSearching && <Loader2 className="w-4 h-4 animate-spin text-blue-600" />}
                    {progress.isComplete && <CheckCircle className="w-4 h-4 text-green-600" />}
                  </div>
                  <div className="text-xs text-gray-600">
                    {progress.isComplete
                      ? `${progress.resultsCount} תוצאות נמצאו`
                      : progress.isSearching
                        ? 'מחפש...'
                        : 'ממתין'}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Platforms Selection + sort */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">פלטפורמות חיפוש</h3>
        <div className="flex flex-wrap gap-3 mb-4">
          {platforms.map((platform) => (
            <button
              key={platform.id}
              onClick={() => togglePlatform(platform.id)}
              className={`flex items-center space-x-2 space-x-reverse px-4 py-2 rounded-lg border-2 transition-all ${selectedPlatforms.includes(platform.id)
                ? 'border-blue-500 bg-blue-50 text-blue-700'
                : 'border-gray-200 text-gray-700 hover:border-gray-300'
                }`}
            >
              <span className="text-lg">{platform.logo}</span>
              <span className="font-medium">{platform.name}</span>
              {searchProgress[platform.id]?.isComplete && (
                <span className="text-sm bg-gray-100 px-2 py-1 rounded-full">
                  {searchProgress[platform.id].resultsCount}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="flex items-center gap-3">
            <span className="font-medium text-gray-700">מיון לפי:</span>
            <select
              value={filters.sortBy}
              onChange={(e) => {
                dispatch({ type: 'SET_FILTERS', filters: { sortBy: e.target.value as any } });
                // Re-sort results with new criteria
                const sortedResults = sortResults(searchResults, e.target.value as any, sortOrder);
                dispatch({ type: 'SET_RESULTS', results: sortedResults });
              }}
              className="border border-gray-300 rounded-lg px-3 py-2 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="price">מחיר</option>
              <option value="rating">דירוג</option>
              <option value="delivery">זמינות במלאי</option>
              <option value="platform">פלטפורמה</option>
            </select>

            <button
              onClick={() => {
                const newOrder = sortOrder === 'asc' ? 'desc' : 'asc';
                setSortOrder(newOrder);
                const sortedResults = sortResults(searchResults, filters.sortBy, newOrder);
                dispatch({ type: 'SET_RESULTS', results: sortedResults });
              }}
              className="flex items-center gap-1 px-3 py-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-50 transition-colors"
            >
              {sortOrder === 'asc' ? (
                <SortAsc className="w-4 h-4 text-gray-600" />
              ) : (
                <SortDesc className="w-4 h-4 text-gray-600" />
              )}
              <span className="text-sm text-gray-700">
                {sortOrder === 'asc' ? 'עולה' : 'יורד'}
              </span>
            </button>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={handleRefreshSearch}
              disabled={isLoading}
              className="flex items-center gap-1 text-blue-600 hover:text-blue-700 disabled:opacity-50 px-3 py-2 rounded-lg hover:bg-blue-50 transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              <span className="text-sm">רענן</span>
            </button>

            <div className="flex items-center gap-2 text-gray-600">
              <span className="font-medium">{searchResults.length}</span>
              <span>תוצאות נמצאו</span>
            </div>
          </div>
        </div>
      </div>

      {/* Results grid */}
      {isLoading && Object.keys(searchProgress).length === 0 ? (
        <div className="bg-white rounded-xl shadow-lg p-12 text-center">
          <Loader2 className="animate-spin h-12 w-12 mx-auto mb-4 text-blue-600" />
          <h3 className="text-xl font-semibold text-gray-800 mb-2">מחפש בכל הפלטפורמות...</h3>
          <p className="text-gray-600">זה יכול לקחת כמה שניות</p>
        </div>
      ) : searchResults.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 items-stretch">
          {searchResults.map((result) => (
            <ResultCard key={result.id} result={result} />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-lg p-12 text-center">
          <SearchIcon className="mx-auto w-16 h-16 text-gray-400 mb-4" />
          <h3 className="text-xl font-semibold text-gray-800 mb-2">לא נמצאו תוצאות</h3>
          <p className="text-gray-600 mb-4">נסה לחפש עם מילות מפתח אחרות או בחר קטגוריה אחרת</p>
          <button onClick={goBack} className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors">
            חזור לחיפוש
          </button>
        </div>
      )}

    </div>
  );
}
