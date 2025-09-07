import React from 'react';
import { ArrowRight, RefreshCw, Zap, Loader2, CheckCircle, Search as SearchIcon, MapPin, Star, Shield, Truck } from 'lucide-react';
import { useSearchContext } from '../context/SearchProvider';
import { PlatformSearchService, type Platform } from '../../../services/platformSearchService';
import type { PlatformSearchResult } from '../../../services/platformSearchService';
import { VehicleApiService } from '../../../services/vehicleApiService';

function sortResults(results: PlatformSearchResult[], sortBy: 'price'|'rating'|'delivery'|'platform') {
  return [...results].sort((a, b) => {
    switch (sortBy) {
      case 'price': return a.price - b.price;
      case 'rating': return b.rating - a.rating;
      case 'delivery': return a.inStock ? -1 : 1;
      case 'platform': return a.platform.localeCompare(b.platform);
      default: return 0;
    }
  });
}

export default function Results() {
  const { state, dispatch } = useSearchContext();
  const { selectedPlatforms, searchProgress, isLoading, searchResults, partQuery, vehicleInfo, filters } = state;
  const platforms: Platform[] = PlatformSearchService.getPlatforms();

  // init selected platforms at mount (como tenías)
  React.useEffect(() => {
    if (!state.selectedPlatforms.length) {
      dispatch({ type: 'SET_SELECTED_PLATFORMS', ids: platforms.filter(p => p.isActive).map(p => p.id) });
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
    dispatch({ type: 'INIT_PROGRESS', platformIds: selectedPlatforms });
    dispatch({ type: 'SET_RESULTS', results: [] });

    try {
      const allResults = await PlatformSearchService.searchAllPlatforms(
        selectedPlatforms,
        state.partQuery,
        state.vehicleInfo,
        (platformId, results) => {
          dispatch({ type: 'PATCH_PROGRESS', platformId, patch: { isSearching: false, isComplete: true, resultsCount: results.length } });
          dispatch({ type: 'SET_RESULTS', results: sortResults([...state.searchResults, ...results], filters.sortBy) });
        }
      );

      dispatch({ type: 'SET_RESULTS', results: sortResults(allResults, filters.sortBy) });
    } catch (e) {
      console.error('Search failed:', e);
    } finally {
      dispatch({ type: 'SET_LOADING', value: false });
    }
  };

  // correr búsqueda al entrar a la pantalla
  React.useEffect(() => {
    handleSearch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <button onClick={goBack} className="flex items-center text-gray-600 hover:text-gray-800 transition-colors">
          <ArrowRight className="w-5 h-5 ml-1" /> חזור לבחירת חלק
        </button>
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">תוצאות חיפוש עבור "{partQuery}"</h1>
          {vehicleInfo && (
            <p className="text-lg text-gray-600">
              {vehicleInfo.manufacturer} {vehicleInfo.model} {vehicleInfo.sub_model ? `${vehicleInfo.sub_model} ` : ''}({vehicleInfo.year})
            </p>
          )}
        </div>
        <button onClick={resetSearch} className="text-gray-600 hover:text-gray-800 transition-colors">חיפוש חדש</button>
      </div>

      {/* Search Progress */}
      {isLoading && Object.keys(searchProgress).length > 0 && (
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <Zap className="w-5 h-5 ml-2 text-blue-600" /> מחפש בפלטפורמות...
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {selectedPlatforms.map(pid => {
              const platform = platforms.find(p => p.id === pid);
              const progress = searchProgress[pid];
              if (!platform || !progress) return null;
              return (
                <div key={pid} className={`p-4 rounded-lg border-2 transition-all ${
                  progress.isComplete ? 'border-green-2 00 bg-green-50' : progress.isSearching ? 'border-blue-200 bg-blue-50' : 'border-gray-200 bg-gray-50'
                }`}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2 space-x-reverse">
                      <span className="text-lg">{platform.logo}</span>
                      <span className="font-medium text-sm">{platform.name}</span>
                    </div>
                    {progress.isSearching && <Loader2 className="w-4 h-4 animate-spin text-blue-600" />}
                    {progress.isComplete && <CheckCircle className="w-4 h-4 text-green-600" />}
                  </div>
                  <div className="text-xs text-gray-600">
                    {progress.isComplete ? `${progress.resultsCount} תוצאות נמצאו` : progress.isSearching ? 'מחפש...' : 'ממתין'}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Platforms Selection + sort */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">פלטפורמות חיפוש</h3>
        <div className="flex flex-wrap gap-3 mb-4">
          {platforms.map((platform) => (
            <button
              key={platform.id}
              onClick={() => togglePlatform(platform.id)}
              className={`flex items-center space-x-2 space-x-reverse px-4 py-2 rounded-lg border-2 transition-all ${
                selectedPlatforms.includes(platform.id) ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-200 text-gray-700 hover:border-gray-300'
              }`}
            >
              <span className="text-lg">{platform.logo}</span>
              <span className="font-medium">{platform.name}</span>
              {searchProgress[platform.id]?.isComplete && (
                <span className="text-sm bg-gray-100 px-2 py-1 rounded-full">{searchProgress[platform.id].resultsCount}</span>
              )}
            </button>
          ))}
        </div>

        <div className="flex items-center space-x-4 space-x-reverse">
          <span className="font-medium text-gray-700">מיון לפי:</span>
          <select
            value={filters.sortBy}
            onChange={(e) => dispatch({ type: 'SET_FILTERS', filters: { sortBy: e.target.value as any } })}
            className="border border-gray-300 rounded-lg px-3 py-2"
          >
            <option value="price">מחיר (נמוך לגבוה)</option>
            <option value="rating">דירוג (גבוה לנמוך)</option>
            <option value="delivery">זמינות במלאי</option>
            <option value="platform">פלטפורמה</option>
          </select>

          <button onClick={handleRefreshSearch} disabled={isLoading} className="flex items-center space-x-1 space-x-reverse text-blue-600 hover:text-blue-700 disabled:opacity-50">
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            <span className="text-sm">רענן</span>
          </button>

          <span className="text-gray-600">{searchResults.length} תוצאות נמצאו</span>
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Vehicle card */}
          {state.vehicleInfo && (
            <div className="bg-gradient-to-br from-blue-50 to-orange-50 border-2 border-blue-200 rounded-xl p-6 hover:shadow-lg transition-all">
              <div className="text-center mb-4">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">הרכב שלך</h3>
                <div className="relative mb-4">
                  <img
                    src={PlatformSearchService.getVehicleImageForDisplay(state.vehicleInfo)}
                    alt={`${state.vehicleInfo.manufacturer} ${state.vehicleInfo.model}`}
                    className="w-full h-48 object-cover rounded-lg shadow-md"
                  />
                  <div className="absolute bottom-2 right-2 bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-medium">
                    {state.vehicleInfo.manufacturer}
                  </div>
                </div>
                <div className="space-y-1 text-sm">
                  <p className="font-semibold text-gray-800">{state.vehicleInfo.model} {state.vehicleInfo.sub_model || ''}</p>
                  <p className="text-gray-600">שנת ייצור: {state.vehicleInfo.year}</p>
                  <p className="text-gray-600">מספר רכב: {VehicleApiService.formatLicenseNumber(state.vehicleInfo.license_number)}</p>
                </div>
              </div>
            </div>
          )}

          {searchResults.map((result) => (
            <div key={result.id} className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-all">
              <div className="relative mb-4">
                <img src={result.image} alt={result.title} className="w-full h-48 object-cover rounded-lg" />
                <div className="absolute top-2 right-2 bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-medium">{result.platform}</div>
                {result.discount && <div className="absolute top-2 left-2 bg-red-500 text-white px-2 py-1 rounded-full text-xs font-medium">-{result.discount}%</div>}
                {result.inStock && (
                  <div className="absolute bottom-2 right-2 bg-green-500 text-white px-2 py-1 rounded-full text-xs font-medium flex items-center">
                    <CheckCircle className="w-3 h-3 ml-1" /> במלאי
                  </div>
                )}
              </div>

              <h3 className="text-lg font-semibold text-gray-800 mb-2">{result.title}</h3>
              <p className="text-gray-600 text-sm mb-3">{result.description}</p>

              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-gray-500">מק״ט: {result.partNumber}</span>
                <div className="flex items-center">
                  <Star className="w-4 h-4 text-yellow-400 fill-current" />
                  <span className="text-sm text-gray-600 mr-1">{result.rating.toFixed(1)}</span>
                </div>
              </div>

              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center text-sm text-gray-500">
                  <Shield className="w-4 h-4 ml-1" /> {result.condition} • {result.warrantyMonths} חודשי אחריות
                </div>
              </div>

              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center text-sm text-gray-500">
                  <Truck className="w-4 h-4 ml-1" /> {result.deliveryTime}
                </div>
                <div className="flex items-center text-sm text-gray-500">
                  <MapPin className="w-4 h-4 ml-1" /> {result.location}
                </div>
              </div>

              <div className="flex items-center justify-between mb-4">
                <div>
                  {result.originalPrice && <span className="text-sm text-gray-400 line-through ml-2">₪{result.originalPrice}</span>}
                  <span className="text-2xl font-bold text-blue-600">₪{Math.round(result.price)}</span>
                </div>
                <span className={`text-sm px-2 py-1 rounded-full ${result.inStock ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                  {result.availability}
                </span>
              </div>

              <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                <p className="text-sm font-medium text-gray-700">ספק: {result.supplierName}</p>
                <p className="text-sm text-gray-600">טלפון: {result.supplierPhone}</p>
              </div>

              <button
                onClick={() => { dispatch({ type: 'SET_SELECTED_PART', part: result }); dispatch({ type: 'SET_STEP', step: 'INSTALLATION' }); }}
                className="block w-full mt-2 bg-green-600 text-white py-2 rounded-lg font-medium hover:bg-green-700 transition-all text-center"
              >
                חפש מוסכים להתקנה
              </button>

              <a href={result.url} target="_blank" rel="noopener noreferrer" className="block w-full mt-2 bg-gray-100 text-gray-700 py-2 rounded-lg font-medium hover:bg-gray-200 transition-all text-center">
                צפה באתר {result.platform}
              </a>
            </div>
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
