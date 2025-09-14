import React from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { useSearchContext } from '../context/SearchProvider';
import { useSearch } from '../hooks/useSearch';
import { partCategories } from '../constants/categories';
import { VehicleApiService } from '../../../services/vehicleApiService';
import Popup from '../../../components/Popup';

export default function PartSelection() {
  const { state, dispatch } = useSearchContext();
  const { searchAll } = useSearch();
  const { vehicleInfo, selectedCategoryId, partQuery, isLoading, errorMessage } = state;

  const selectCategory = (categoryId: string) => {
    dispatch({ type: 'SET_SELECTED_CATEGORY', id: categoryId });
    const category = partCategories.find(c => c.id === categoryId);
    if (category) dispatch({ type: 'SET_PART_QUERY', value: category.name });
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <button
          onClick={() => dispatch({ type: 'SET_STEP', step: 'VEHICLE_INPUT' })}
          className="flex items-center text-gray-600 hover:text-gray-800 transition-colors"
        >
          <ArrowRight className="w-5 h-5 ml-1" />
          חזור
        </button>
        <div className="text-center">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2">איזה חלק אתה מחפש?</h1>
          {vehicleInfo && (
            <p className="text-lg text-gray-600">
              עבור {vehicleInfo.manufacturer} {vehicleInfo.model} ({vehicleInfo.year})
            </p>
          )}
        </div>
        <div />
      </div>

      {/* Vehicle Info */}
      {vehicleInfo && (
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
            <div className="bg-blue-50 p-3 rounded-lg text-center">
              <div className="text-sm text-gray-600">מספר רכב</div>
              <div className="font-semibold">
                {VehicleApiService.formatLicenseNumber(vehicleInfo.license_number)}
              </div>
            </div>
            <div className="bg-green-50 p-3 rounded-lg text-center">
              <div className="text-sm text-gray-600">יצרן</div>
              <div className="font-semibold">{vehicleInfo.manufacturer}</div>
            </div>
            <div className="bg-orange-50 p-3 rounded-lg text-center">
              <div className="text-sm text-gray-600">דגם</div>
              <div className="font-semibold">{vehicleInfo.model}</div>
            </div>
            {vehicleInfo.sub_model && (
              <div className="bg-yellow-50 p-3 rounded-lg text-center">
                <div className="text-sm text-gray-600">תת דגם</div>
                <div className="font-semibold text-sm">{vehicleInfo.sub_model}</div>
              </div>
            )}
            <div className="bg-purple-50 p-3 rounded-lg text-center">
              <div className="text-sm text-gray-600">שנת ייצור</div>
              <div className="font-semibold">{vehicleInfo.year}</div>
            </div>
            {vehicleInfo.chassis_number && (
              <div className="bg-red-50 p-3 rounded-lg text-center">
                <div className="text-sm text-gray-600">מספר שלדה</div>
                <div className="font-semibold text-xs">{vehicleInfo.chassis_number}</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Search box */}
      <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
        <div className="space-y-6">
          <div className="relative">
            <input
              type="text"
              placeholder={
                vehicleInfo
                  ? `הכנס תיאור החלק (למשל: מראה, בלמים, פילטר) - יחפש עבור ${vehicleInfo.model} ${vehicleInfo.sub_model || ''} ${vehicleInfo.year}`
                  : 'או הכנס מק״ט או תיאור החלק (למשל: BR-001, בלמים קדמיים)'
              }
              value={partQuery}
              onChange={(e) => dispatch({ type: 'SET_PART_QUERY', value: e.target.value })}
              onKeyDown={(e) => e.key === 'Enter' && searchAll()}
              className="w-full px-6 py-4 text-lg border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
            />
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-6 h-6" />
          </div>

          <button
            onClick={searchAll}
            disabled={!partQuery.trim() || isLoading}
            className="w-full bg-gradient-to-r from-blue-600 to-orange-600 text-white px-8 py-4 rounded-xl font-semibold text-lg hover:from-blue-700 hover:to-orange-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl"
          >
            {isLoading ? 'מחפש בכל הפלטפורמות...' : 'חפש בכל הפלטפורמות'}
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-xl p-8">
        {/* Popular */}
        <div className="mb-8">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">קטגוריות פופולריות</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {partCategories.filter(c => c.popular).map(category => (
              <button
                key={category.id}
                onClick={() => selectCategory(category.id)}
                className={`p-4 rounded-xl border-2 transition-all hover:shadow-md ${selectedCategoryId === category.id
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-200 hover:border-gray-300 text-gray-700'
                  }`}
              >
                <div className="text-3xl mb-2">{category.icon}</div>
                <div className="font-medium">{category.name}</div>
              </button>
            ))}
          </div>
        </div>

        {/* All */}
        <div className="mb-8">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">כל הקטגוריות</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {partCategories.map(category => (
              <button
                key={category.id}
                onClick={() => selectCategory(category.id)}
                className={`p-3 rounded-lg border transition-all text-sm ${selectedCategoryId === category.id
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-200 hover:border-gray-300 text-gray-700'
                  }`}
              >
                <span className="ml-2">{category.icon}</span>
                {category.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* OEM Error Popup */}
      <Popup
        isOpen={!!errorMessage}
        title="חלק לא נמצא"
        message={errorMessage || ""}
        type="error"
        onClose={() => dispatch({ type: "CLEAR_ERROR" })}
      />
    </div>
  );
}
