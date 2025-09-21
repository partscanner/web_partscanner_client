import React from 'react';
import { useTranslation } from 'react-i18next';
import { Search as SearchIcon } from 'lucide-react';
import { useSearchContext } from '../context/SearchProvider';
import { useResults } from '../hooks/useResults';
import VehicleHeroCard from '../components/VehicleHeroCard';
import ResultsHeader from '../components/ResultsHeader';
import ResultsControls from '../components/ResultsControls';
import ResultList from '../components/ResultList';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import OemOptionalNotice from '../components/OemOptionalNotice';
import Popup from '../../../components/Popup';

export default function Results() {
  const { t } = useTranslation();
  const { state } = useSearchContext();
  const { selectedPlatforms, searchProgress, isLoading, searchResults, partQuery, vehicleInfo, filters } = state;
  const {
    platforms, sortOrder, showThankYouPopup, isOemOptional, handleSortChange, handleSortOrderChange,
    togglePlatform, goBack, resetSearch, handleRefreshSearch, handleThankYou, closeThankYou
  } = useResults();

  const renderContent = () => {
    if (isLoading && Object.keys(searchProgress).length === 0) return <LoadingState />;
    if (searchResults.length > 0) return <ResultList results={searchResults} onButtonClick={handleThankYou} />;
    return (
      <EmptyState
        icon={SearchIcon}
        title={t('results.noResultsTitle')}
        message={t('results.noResultsMessage')}
        actionLabel={t('results.backToSearch')}
        onAction={goBack}
      />
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-orange-50" dir="rtl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <ResultsHeader
          partQuery={partQuery}
          vehicleInfo={vehicleInfo}
          onGoBack={goBack}
          onResetSearch={resetSearch}
        />

        {vehicleInfo && (
          <div className="mb-8">
            <VehicleHeroCard vehicleInfo={vehicleInfo} />
          </div>
        )}

        <ResultsControls
          platforms={platforms}
          selectedPlatforms={selectedPlatforms}
          searchProgress={searchProgress}
          filters={filters}
          sortOrder={sortOrder}
          resultsCount={searchResults.length}
          isLoading={isLoading}
          onTogglePlatform={togglePlatform}
          onSortChange={handleSortChange}
          onSortOrderChange={handleSortOrderChange}
          onRefresh={handleRefreshSearch}
        />

        {/* Show OEM optional notice when fallback search was used */}
        <OemOptionalNotice show={isOemOptional} />

        {renderContent()}

        <Popup
          isOpen={showThankYouPopup}
          title={t('results.thankYou.title')}
          message={t('results.thankYou.message')}
          type="success"
          onClose={closeThankYou}
        />
      </div>
    </div>
  );
}
