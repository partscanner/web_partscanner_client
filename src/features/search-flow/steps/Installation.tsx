import React from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchContext } from '../context/SearchProvider';
// import { mockMechanics, type MockMechanic } from '../installation/mock/mechanics';
// import MechanicGrid from '../installation/MechanicGrid';
// import Popup from '../../../components/Popup';

export default function Installation() {
  const { t } = useTranslation();
  const { dispatch } = useSearchContext();
  // const [showThankYouPopup, setShowThankYouPopup] = useState(false);
  // const [selectedMechanic, setSelectedMechanic] = useState<MockMechanic | null>(null);

  // const handleContact = (mechanic: MockMechanic) => {
  //   setSelectedMechanic(mechanic);
  //   setShowThankYouPopup(true);
  // };

  // const handleFinish = () => {
  //   // Navigate to Step 1 and close popup
  //   setShowThankYouPopup(false);
  //   setSelectedMechanic(null);
  //   dispatch({ type: 'RESET_FLOW' });
  // };

  // const handleClose = () => {
  //   // Just close popup, stay on current page
  //   setShowThankYouPopup(false);
  //   setSelectedMechanic(null);
  // };

  // const goBack = () => {
  //   dispatch({ type: 'SET_STEP', step: 'RESULTS' });
  // };

  const goBackToSearch = () => {
    dispatch({ type: 'RESET_FLOW' });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-orange-50" dir="rtl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* TODO(temporary): Step 4 (installers grid) disabled for MVP. Restore when providers are ready. */}
        {/* 
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {t('installation.title')}
            </h1>
            <p className="text-gray-600">
              {t('installation.subtitle')}
            </p>
          </div>

          <div className="flex gap-4">
            <button
              onClick={goBack}
              className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
            >
              <ArrowRight className="w-5 h-5 rotate-180" />
              {t('installation.backToResults')}
            </button>

            <button
              onClick={newSearch}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <RefreshCw className="w-5 h-5" />
              {t('installation.newSearch')}
            </button>
          </div>
        </div>

        <MechanicGrid mechanics={mockMechanics} onContact={handleContact} />

        {showThankYouPopup && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-neutral-800 rounded-2xl shadow-xl max-w-md w-full p-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                {t('installation.thankyou.title')}
              </h2>

              <p className="text-gray-600 dark:text-gray-300 mb-6">
                {t('installation.thankyou.message')}
              </p>

              <div className="flex gap-3">
                <button
                  onClick={handleFinish}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white font-medium py-3 px-4 rounded-xl transition-colors"
                >
                  {t('installation.thankyou.finish')}
                </button>

                <button
                  onClick={handleClose}
                  className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium py-3 px-4 rounded-xl transition-colors"
                >
                  {t('installation.thankyou.close')}
                </button>
              </div>
            </div>
          </div>
        )}
        */}

        {/* Temporary Coming Soon Placeholder */}
        <section
          className="min-h-[50vh] flex flex-col items-center justify-center text-center gap-6 px-4"
          dir="rtl"
          data-testid="step4-coming-soon"
        >
          <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              {t('step4.comingSoon')}
            </h2>
            <p className="text-gray-600 mb-6">
              {t('step4.description')}
            </p>

            <button
              onClick={goBackToSearch}
              data-testid="back-to-start"
              className="w-full px-6 py-3 rounded-2xl shadow-md hover:shadow-lg transition-all font-medium bg-blue-600 text-white hover:bg-blue-700"
            >
              {t('actions.backToStart')}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
