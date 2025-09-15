import { Settings, CheckCircle } from 'lucide-react';
import { SearchProvider, useSearchContext } from '../features/search-flow/context/SearchProvider';
import { Stepper } from '../ui/Stepper.tsx';
import VehicleInput from '../features/search-flow/steps/VehicleInput.tsx';
import PartSelection from '../features/search-flow/steps/PartSelection.tsx';
import Results from '../features/search-flow/steps/Results.tsx';
import Installation from '../features/search-flow/steps/Installation.tsx';
import Popup from '../components/Popup.tsx';

function FlowRouter() {
  const { state, dispatch } = useSearchContext();

  return (
    <>
      {state.currentStep === 'VEHICLE_INPUT' && <VehicleInput />}
      {state.currentStep === 'PART_SELECTION' && <PartSelection />}
      {state.currentStep === 'RESULTS' && <Results />}
      {state.currentStep === 'INSTALLATION' && <Installation />}
      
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

export default function App() {
  return (
    <SearchProvider>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-orange-50" dir="rtl">
        {/* Header */}
        <header className="bg-white shadow-lg border-b-2 border-blue-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center space-x-4 space-x-reverse">
                <div className="flex items-center space-x-2 space-x-reverse">
                  <Settings className="h-8 w-8 text-blue-600" />
                  <span className="text-2xl font-bold text-gray-800">חיפוש חלקי רכב</span>
                </div>
              </div>
              <Stepper />
              <nav className="hidden md:flex space-x-8 space-x-reverse">
                {/* El botón “חיפוש חדש” ahora vive dentro de cada step según convenga */}
              </nav>
            </div>
          </div>
        </header>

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
    </SearchProvider>
  );
}
