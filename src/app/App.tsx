import React, { Suspense } from 'react';
import { CheckCircle } from 'lucide-react';
import { SearchProvider, useSearchContext } from '../features/search-flow/context/SearchProvider';
import { Stepper } from '../ui/Stepper.tsx';
import VehicleInput from '../features/search-flow/steps/VehicleInput.tsx';
import PartSelection from '../features/search-flow/steps/PartSelection.tsx';
import Results from '../features/search-flow/steps/Results.tsx';
import Popup from '../components/Popup.tsx';
import AppErrorBoundary from '../ui/AppErrorBoundary.tsx';
import { BrandLockup } from '../components/brand';
// import { DebugPanel } from '../components/DebugPanel.tsx';

// Responsive BrandLockup component that adjusts size based on screen width
function ResponsiveBrandLockup({ onHomeClick }: { onHomeClick?: () => void }) {
  return (
    <>
      {/* Mobile: size="sm" (≤480px) */}
      <BrandLockup
        size="sm"
        className="sm:hidden"
        onHomeClick={onHomeClick}
      />

      {/* Tablet: size="lg" (768-1279px) */}
      <BrandLockup
        size="lg"
        className="hidden sm:inline-flex xl:hidden"
        onHomeClick={onHomeClick}
      />

      {/* Desktop: size="xl" (≥1280px) */}
      <BrandLockup
        size="xl"
        className="hidden xl:inline-flex"
        onHomeClick={onHomeClick}
      />
    </>
  );
}

// Lazy load the Installation component (non-critical for initial loading)
const Installation = React.lazy(() => import('../features/search-flow/steps/Installation.tsx'));

function FlowRouter() {
  const { state, dispatch } = useSearchContext();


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
                <p className="text-lg text-gray-600">טוען מידע התקנה...</p>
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
        title="שגיאה בחיפוש רכב"
        message={state.errorMessage || ''}
        type="error"
        onClose={() => dispatch({ type: 'CLEAR_ERROR' })}
      />
    </>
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
          <nav className="hidden md:flex space-x-8 space-x-reverse flex-shrink-0">
            {/* El botón "חיפוש חדש" ahora vive dentro de cada step según convenga */}
          </nav>
        </div>
      </div>
    </header>
  );
}

export default function App() {
  return (
    <AppErrorBoundary enableLogging={true}>
      <SearchProvider>
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-orange-50" dir="rtl">
          {/* Header */}
          <AppHeader />

          {/* Main */}
          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <FlowRouter />
          </main>

          {/* Footer */}
          <footer className="bg-gray-800 text-white mt-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div>
                  <h4 className="text-xl font-semibold mb-4">חיפוש חלקי רכב</h4>
                  <p className="text-gray-300">
                    הפלטפורמה המובילה לחיפוש חלקי רכב בישראל. מצא את החלק שאתה מחפש במחירים הטובים ביותר.
                  </p>
                  <div className="mt-4 text-sm text-blue-300">
                    <CheckCircle className="inline-block w-4 h-4 ml-1" />
                    מחובר למאגר הרכבים הממשלתי
                  </div>
                </div>
                <div>
                  <h4 className="text-xl font-semibold mb-4">קישורים מהירים</h4>
                  <ul className="space-y-2 text-gray-300">
                    <li><a href="#" className="hover:text-white transition-colors">חיפוש מתקדם</a></li>
                    <li><a href="#" className="hover:text-white transition-colors">פלטפורמות</a></li>
                    <li><a href="#" className="hover:text-white transition-colors">שאלות נפוצות</a></li>
                    <li><a href="#" className="hover:text-white transition-colors">תנאי שימוש</a></li>
                  </ul>
                </div>
                <div>
                  <h4 className="text-xl font-semibold mb-4">צור קשר</h4>
                  <div className="space-y-2 text-gray-300">
                    <div className="flex items-center">
                      <span className="w-5 h-5 ml-2 inline-block">📞</span>
                      <span>03-1234567</span>
                    </div>
                    <div className="flex items-center">
                      <span className="w-5 h-5 ml-2 inline-block">✉️</span>
                      <span>info@carparts.co.il</span>
                    </div>
                    <div className="flex items-center">
                      <span className="w-5 h-5 ml-2 inline-block">📍</span>
                      <span>תל אביב, ישראל</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-400">
                <p>&copy; 2024 חיפוש חלקי רכב. כל הזכויות שמורות.</p>
              </div>
            </div>
          </footer>
        </div>

        {/* Dev-only Debug Panel */}
        {/* <DebugPanel /> */}
      </SearchProvider>
    </AppErrorBoundary>
  );
}
