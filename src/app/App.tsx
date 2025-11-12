import React, { Suspense } from 'react';
import { CheckCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { SearchProvider, useSearchContext } from '../features/search-flow/context/SearchProvider';
import { Stepper } from '../ui/Stepper.tsx';
import VehicleInput from '../features/search-flow/steps/VehicleInput.tsx';
import PartSelection from '../features/search-flow/steps/PartSelection.tsx';
import Results from '../features/search-flow/steps/Results.tsx';
import Popup from '../components/Popup.tsx';
import AppErrorBoundary from '../ui/AppErrorBoundary.tsx';
import { BrandLockup } from '../components/brand';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { I18nDiagnostics } from '../components/I18nDiagnostics';
import { WhatsAppButton } from '../components/WhatsAppButton';
// import { DebugPanel } from '../components/DebugPanel.tsx';

// Responsive BrandLockup component that adjusts size based on screen width
function ResponsiveBrandLockup({ onHomeClick }: { onHomeClick?: () => void }) {
  return (
    <>
      <span className="inline-flex sm:hidden">
        <BrandLockup size="sm" onHomeClick={onHomeClick} />
      </span>

      <span className="hidden sm:inline-flex xl:hidden">
        <BrandLockup size="lg" onHomeClick={onHomeClick} />
      </span>

      <span className="hidden xl:inline-flex">
        <BrandLockup size="xl" onHomeClick={onHomeClick} />
      </span>
    </>
  );
}


// Lazy load the Installation component (non-critical for initial loading)
const Installation = React.lazy(() => import('../features/search-flow/steps/Installation.tsx'));

function FlowRouter() {
  const { state, dispatch } = useSearchContext();
  const { t } = useTranslation();


  return (
    <>
      {state.currentStep === 'VEHICLE_INPUT' && (
        <AppErrorBoundary
          onRetry={() => window.location.reload()}
          onGoBack={() => dispatch({ type: 'RESET_FLOW' })}
          enableLogging={true}
        >
          <VehicleInput />
        </AppErrorBoundary>
      )}
      {state.currentStep === 'PART_SELECTION' && (
        <AppErrorBoundary
          onRetry={() => dispatch({ type: 'SET_STEP', step: 'PART_SELECTION' })}
          onGoBack={() => dispatch({ type: 'SET_STEP', step: 'VEHICLE_INPUT' })}
          enableLogging={true}
        >
          <PartSelection />
        </AppErrorBoundary>
      )}
      {state.currentStep === 'RESULTS' && (
        <AppErrorBoundary
          onRetry={() => dispatch({ type: 'SET_STEP', step: 'RESULTS' })}
          onGoBack={() => dispatch({ type: 'SET_STEP', step: 'PART_SELECTION' })}
          enableLogging={true}
        >
          <Results />
        </AppErrorBoundary>
      )}
      {state.currentStep === 'INSTALLATION' && (
        <AppErrorBoundary
          onRetry={() => dispatch({ type: 'SET_STEP', step: 'INSTALLATION' })}
          onGoBack={() => dispatch({ type: 'SET_STEP', step: 'RESULTS' })}
          enableLogging={true}
        >
          <Suspense
            fallback={
              <div
                className="bg-white rounded-2xl shadow-lg p-12 text-center"
                aria-live="polite"
                aria-busy="true"
              >
                <div className="animate-spin h-8 w-8 mx-auto mb-4 border-4 border-blue-600 border-t-transparent rounded-full" aria-hidden="true"></div>
                <p className="text-lg text-gray-600">{t('common.loading')}</p>
              </div>
            }
          >
            <Installation />
          </Suspense>
        </AppErrorBoundary>
      )}

      {/* Error popup for vehicle lookup failures */}
      <Popup
        isOpen={!!state.errorMessage}
        title={t('vehicle.error.title')}
        message={state.errorMessage || ''}
        type="error"
        onClose={() => dispatch({ type: 'CLEAR_ERROR' })}
      />
    </>
  );
}

function AppFooter() {
  const { t, i18n } = useTranslation();

  return (
    <footer 
      className="bg-gray-800 text-white mt-16"
      dir={i18n.language === 'he' ? 'rtl' : 'ltr'}
    >
      <div className="max-w-5xl mx-auto px-3 sm:px-4 lg:px-5 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h4 className="text-xl font-semibold mb-4">{t('footer.title')}</h4>
            <p className="text-gray-300">
              {t('footer.description')}
            </p>
            <div className="mt-4 text-sm text-blue-300">
              <CheckCircle className="inline-block w-4 h-4 me-1" />
              {t('footer.governmentConnection')}
            </div>
          </div>
          <div>
            <h4 className="text-xl font-semibold mb-4">{t('footer.contact.title')}</h4>
            <div className="space-y-2 text-gray-300">
              <div className="flex items-center">
                <span className="w-5 h-5 me-2 inline-block">📞</span>
                <span>{t('footer.contact.phone')}</span>
              </div>
              <div className="flex items-center">
                <span className="w-5 h-5 me-2 inline-block">✉️</span>
                <span>{t('footer.contact.email')}</span>
              </div>
              <div className="flex items-center">
                <span className="w-5 h-5 me-2 inline-block">📍</span>
                <span>{t('footer.contact.location')}</span>
              </div>
            </div>
          </div>
        </div>
        <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-400">
          <p>{t('footer.copyright')}</p>
        </div>
      </div>
    </footer>
  );
}

function AppHeader() {
  const { dispatch } = useSearchContext();

  return (
    <header className="bg-white shadow-lg border-b-2 border-blue-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <div className="contents">
            <ResponsiveBrandLockup
              onHomeClick={() => {
                // Reset to vehicle input step when clicking brand
                dispatch({ type: 'SET_STEP', step: 'VEHICLE_INPUT' });
              }}
            />
          </div>
          <div className="flex-1 min-w-0 flex justify-center">
            <Stepper />
          </div>
          <nav className="flex items-center gap-2 flex-shrink-0">
            <LanguageSwitcher />
          </nav>
        </div>
      </div>
    </header>
  );
}

export default function App() {
  return (
    <AppErrorBoundary enableLogging={true}>
      {/* Dev-only i18n diagnostics */}
      {process.env.NODE_ENV === 'development' && <I18nDiagnostics />}
      
      <SearchProvider>
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-orange-50">
          {/* Header */}
          <AppHeader />

          {/* Main */}
          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <FlowRouter />
          </main>

          {/* Footer */}
          <AppFooter />
        </div>

        {/* WhatsApp Floating Button */}
        <WhatsAppButton />

        {/* Dev-only Debug Panel */}
        {/* <DebugPanel /> */}
      </SearchProvider>
    </AppErrorBoundary>
  );
}
