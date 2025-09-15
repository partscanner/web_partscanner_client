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
  Grid3X3,
} from 'lucide-react';

import { useSearchContext } from '../context/SearchProvider';
import { PlatformSearchService } from "../../../services/platform-search/service";
import { PlatformSearchResult, Platform } from '../../../services/platform-search/types';
import VehicleHeroCard from '../components/VehicleHeroCard';
import ResultCard from '../components/ResultCard';
import Popup from '../../../components/Popup';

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
 * Features equal-height cards, platform identification, responsive design, and thank you popup
 */
export default function Results() {
  const { state, dispatch } = useSearchContext();
  const { selectedPlatforms, searchProgress, isLoading, searchResults, partQuery, vehicleInfo, filters } = state;

  const [sortOrder, setSortOrder] = React.useState<'asc' | 'desc'>('asc');
  const [showThankYouPopup, setShowThankYouPopup] = React.useState(false);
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

  // Handle thank you popup and redirect
  const handleButtonClick = () => {
    setShowThankYouPopup(true);
  };

  const handleCloseThankYouPopup = () => {
    setShowThankYouPopup(false);
    // Redirect to homepage after popup is closed manually
    dispatch({ type: 'RESET_FLOW' });
  };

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
      // Handle NO_OEM_FOUND error specifically
      if (e instanceof Error && e.message === "NO_OEM_FOUND") {
        dispatch({ type: 'OEM_NOT_FOUND' });
      }
    } finally {
      dispatch({ type: 'SET_LOADING', value: false });
    }
  };

  // Execute search when component mounts
  React.useEffect(() => {
    handleSearch();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-orange-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Enhanced Header */}
        <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
            <button
              onClick={goBack}
              className="flex items-center gap-2 px-6 py-3 text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-xl transition-all duration-200 border border-gray-200 hover:border-gray-300 hover:shadow-md font-medium"
            >
              <ArrowRight className="w-5 h-5" />
              <span className="font-medium">חזור לבחירת חלק</span>
            </button>

            <div className="text-center flex-1">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-800 mb-3">
                תוצאות חיפוש עבור "{partQuery}"
              </h1>
              {vehicleInfo && (
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 inline-block">
                  <p className="text-lg font-semibold text-gray-700">
                    {vehicleInfo.manufacturer} {vehicleInfo.model} {vehicleInfo.sub_model ? `${vehicleInfo.sub_model} ` : ''}({vehicleInfo.year})
                  </p>
                </div>
              )}
            </div>

            <button
              onClick={resetSearch}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              <SearchIcon className="w-5 h-5" />
              <span className="font-medium">חיפוש חדש</span>
            </button>
          </div>
        </div>

        {/* HERO del vehículo */}
        {vehicleInfo && (
          <VehicleHeroCard vehicleInfo={vehicleInfo} />
        )}

        {/* Enhanced Search Progress */}
        {isLoading && Object.keys(searchProgress).length > 0 && (
          <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8">
            <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center justify-center">
              <Zap className="w-6 h-6 ml-3 text-blue-600" />
              <span>מחפש בפלטפורמות...</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {selectedPlatforms.map(pid => {
                const platform = platforms.find(p => p.id === pid);
                const progress = searchProgress[pid];
                if (!platform || !progress) return null;
                return (
                  <div
                    key={pid}
                    className={`p-5 rounded-xl border-2 transition-all duration-300 ${progress.isComplete
                      ? 'border-green-300 bg-gradient-to-br from-green-50 to-emerald-50 shadow-md'
                      : progress.isSearching
                        ? 'border-blue-300 bg-gradient-to-br from-blue-50 to-indigo-50 shadow-md'
                        : 'border-gray-200 bg-gray-50'
                      }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{platform.logo}</span>
                        <span className="font-semibold text-gray-800">{platform.name}</span>
                      </div>
                      {progress.isSearching && <Loader2 className="w-5 h-5 animate-spin text-blue-600" />}
                      {progress.isComplete && <CheckCircle className="w-5 h-5 text-green-600" />}
                    </div>
                    <div className="text-sm font-medium text-gray-600">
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

        {/* Enhanced Platforms Selection and Sorting */}
        <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8">
          <h3 className="text-xl font-bold text-gray-800 mb-6">פלטפורמות חיפוש</h3>

          {/* Platform Selection */}
          <div className="flex flex-wrap gap-3 mb-6">
            {platforms.map((platform) => (
              <button
                key={platform.id}
                onClick={() => togglePlatform(platform.id)}
                className={`flex items-center gap-3 px-5 py-3 rounded-xl border-2 transition-all duration-200 ${selectedPlatforms.includes(platform.id)
                  ? 'border-blue-500 bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-700 shadow-md'
                  : 'border-gray-200 text-gray-700 hover:border-gray-300 hover:bg-gray-50'
                  }`}
              >
                <span className="text-xl">{platform.logo}</span>
                <span className="font-semibold">{platform.name}</span>
                {searchProgress[platform.id]?.isComplete && (
                  <span className="text-sm bg-white px-3 py-1 rounded-full font-medium">
                    {searchProgress[platform.id].resultsCount}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Enhanced Sorting Controls */}
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl p-6">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <span className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                  <Grid3X3 className="w-5 h-5 text-blue-600" />
                  מיון לפי:
                </span>

                <div className="flex flex-wrap items-center gap-3">
                  {/* Sort by dropdown */}
                  <select
                    value={filters.sortBy}
                    onChange={(e) => {
                      dispatch({ type: 'SET_FILTERS', filters: { sortBy: e.target.value as any } });
                      const sortedResults = sortResults(searchResults, e.target.value as any, sortOrder);
                      dispatch({ type: 'SET_RESULTS', results: sortedResults });
                    }}
                    className="border-2 border-gray-300 rounded-xl px-4 py-3 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-medium text-gray-700 min-w-[140px]"
                  >
                    <option value="price">מחיר</option>
                    <option value="rating">דירוג</option>
                    <option value="delivery">זמינות במלאי</option>
                    <option value="platform">פלטפורמה</option>
                  </select>

                  {/* Sort order toggle */}
                  <button
                    onClick={() => {
                      const newOrder = sortOrder === 'asc' ? 'desc' : 'asc';
                      setSortOrder(newOrder);
                      const sortedResults = sortResults(searchResults, filters.sortBy, newOrder);
                      dispatch({ type: 'SET_RESULTS', results: sortedResults });
                    }}
                    className="flex items-center gap-2 px-4 py-3 border-2 border-gray-300 rounded-xl bg-white hover:bg-gray-50 transition-all duration-200 font-medium text-gray-700"
                  >
                    {sortOrder === 'asc' ? (
                      <SortAsc className="w-5 h-5 text-gray-600" />
                    ) : (
                      <SortDesc className="w-5 h-5 text-gray-600" />
                    )}
                    <span>{sortOrder === 'asc' ? 'עולה' : 'יורד'}</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <button
                  onClick={handleRefreshSearch}
                  disabled={isLoading}
                  className="flex items-center gap-2 px-4 py-3 text-blue-600 hover:text-blue-700 disabled:opacity-50 rounded-xl hover:bg-blue-50 transition-all duration-200 font-medium"
                >
                  <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
                  <span>רענן</span>
                </button>

                <div className="flex items-center gap-2 text-gray-700 bg-white px-4 py-3 rounded-xl border-2 border-gray-200">
                  <span className="text-2xl font-bold text-blue-600">{searchResults.length}</span>
                  <span className="font-semibold">תוצאות נמצאו</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Results Grid */}
        {isLoading && Object.keys(searchProgress).length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <Loader2 className="animate-spin h-16 w-16 mx-auto mb-6 text-blue-600" />
            <h3 className="text-2xl font-bold text-gray-800 mb-3">מחפש בכל הפלטפורמות...</h3>
            <p className="text-lg text-gray-600">זה יכול לקחת כמה שניות</p>
          </div>
        ) : searchResults.length > 0 ? (
          <div className="space-y-6">
            {/* Results Header */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
                  <Grid3X3 className="w-7 h-7 text-blue-600" />
                  תוצאות החיפוש
                </h2>
                <div className="text-lg font-semibold text-gray-600">
                  {searchResults.length} תוצאות
                </div>
              </div>
            </div>

            {/* Results Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 items-stretch">
              {searchResults.map((result) => (
                <ResultCard key={result.id} result={result} onButtonClick={handleButtonClick} />
              ))}
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <SearchIcon className="mx-auto w-20 h-20 text-gray-400 mb-6" />
            <h3 className="text-2xl font-bold text-gray-800 mb-3">לא נמצאו תוצאות</h3>
            <p className="text-lg text-gray-600 mb-6">נסה לחפש עם מילות מפתח אחרות או בחר קטגוריה אחרת</p>
            <button
              onClick={goBack}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-8 py-3 rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl font-semibold text-lg"
            >
              חזור לחיפוש
            </button>
          </div>
        )}

        {/* Thank You Popup */}
        <Popup
          isOpen={showThankYouPopup}
          title="תודה רבה!"
          message="תודה שהשתמשת באתר שלנו!"
          type="success"
          onClose={handleCloseThankYouPopup}
        />
      </div>
    </div>
  );
}
