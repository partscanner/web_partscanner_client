import React from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowRight } from 'lucide-react';
import { usePartSelection } from '../hooks/usePartSelection';
import Popup from '../../../components/Popup';
import VehicleInfoDisplay from '../components/VehicleInfoDisplay';
import PartSearchBox from '../components/PartSearchBox';
import PartCategoriesGrid from '../components/PartCategoriesGrid';
import ErrorState from '../components/ErrorState';

export default function PartSelection() {
  const { t } = useTranslation();
  const {
    vehicleInfo,
    selectedCategoryId,
    partQuery,
    isLoading,
    errorMessage,
    selectCategory,
    updatePartQuery,
    searchAll,
    goBack,
    clearError,
    canSearch
  } = usePartSelection();

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <button
          onClick={goBack}
          className="flex items-center text-gray-600 hover:text-gray-800 transition-colors"
        >
          <ArrowRight className="w-5 h-5 ml-1" />
          {t('parts.selection.backButton')}
        </button>
        <div className="text-center">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2">{t('parts.selection.title')}</h1>
          {vehicleInfo && (
            <p className="text-lg text-gray-600">
              {t('parts.selection.forVehicle', {
                manufacturer: vehicleInfo.manufacturer,
                model: vehicleInfo.model,
                year: vehicleInfo.year
              })}
            </p>
          )}
        </div>
        <div />
      </div>

      {/* Vehicle Info */}
      {vehicleInfo && <VehicleInfoDisplay vehicleInfo={vehicleInfo} />}

      {/* Search box */}
      <PartSearchBox
        vehicleInfo={vehicleInfo}
        partQuery={partQuery}
        isLoading={isLoading}
        onQueryChange={updatePartQuery}
        onSearch={searchAll}
      />

      {/* Categories */}
      <PartCategoriesGrid
        selectedCategoryId={selectedCategoryId}
        onSelectCategory={selectCategory}
      />

      {/* OEM Error Popup */}
      <Popup
        isOpen={!!errorMessage}
        title={t('parts.selection.partNotFoundTitle')}
        message={errorMessage || ""}
        type="error"
        onClose={clearError}
      />
    </div>
  );
}
