import React from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowRight } from 'lucide-react';
import { usePartSelection } from '../hooks/usePartSelection';
import Popup from '../../../components/Popup';
import VehicleSummaryCard from '../components/VehicleSummaryCard';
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

  // Early return if no vehicle info (hook should handle navigation)
  if (!vehicleInfo) {
    return null;
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header with back button and title */}
      <div className="flex items-center justify-between mb-8">
        <button
          onClick={goBack}
          className="flex items-center text-gray-600 hover:text-gray-800 transition-colors"
        >
          <ArrowRight className="w-5 h-5 me-1" />
          {t('flow.navigation.back')}
        </button>
        <div className="text-center">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2">
            {t('flow.partSelection.title')}
          </h1>
        </div>
        <div />
      </div>

      {/* Vehicle Summary with License Number */}
      <VehicleSummaryCard vehicle={vehicleInfo} />

      {/* Part Search Box */}
      <PartSearchBox
        partQuery={partQuery}
        isLoading={isLoading}
        onQueryChange={updatePartQuery}
        onSearch={searchAll}
      />

      {/* Part Categories */}
      <PartCategoriesGrid
        selectedCategoryId={selectedCategoryId}
        onSelectCategory={selectCategory}
      />

      {/* Error Popup */}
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
