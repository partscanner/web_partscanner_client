import React from 'react';
import { useTranslation } from 'react-i18next';
import { Search as SearchIcon } from 'lucide-react';
import { useInstallation } from '../hooks/useInstallation';
import InstallationHeader from '../components/InstallationHeader';
import InstallationCard from '../components/InstallationCard';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import Popup from '../../../components/Popup';

export default function Installation() {
  const { t } = useTranslation();
  const { services, isLoading, selectedPart, showThankYouPopup, selectService, goBack, newSearch, closeThankYou } = useInstallation();

  const renderContent = () => {
    if (isLoading) return <LoadingState />;
    if (services.length === 0) {
      return (
        <EmptyState
          icon={SearchIcon}
          title={t('installation.noServices')}
          message={t('installation.noServicesMessage')}
          actionLabel={t('installation.backToResults')}
          onAction={goBack}
        />
      );
    }
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map((service) => (
          <InstallationCard key={service.id} service={service} onSelect={selectService} />
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-orange-50" dir="rtl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <InstallationHeader 
          selectedPart={selectedPart} 
          onGoBack={goBack} 
          onNewSearch={newSearch} 
        />
        {renderContent()}

        {/* Thank-you popup - shown after contact button click */}
        <Popup
          isOpen={showThankYouPopup}
          title={t('installation.contact.thankYouTitle')}
          message={t('installation.contact.thankYouBody')}
          type="success"
          onClose={closeThankYou}
        />
      </div>
    </div>
  );
}
