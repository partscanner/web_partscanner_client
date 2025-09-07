import React from 'react';
import { ArrowRight, Car, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { useVehicle } from '../hooks/useVehicle';
import { useSearchContext } from '../context/SearchProvider';

export default function VehicleInput() {
  const { state, dispatch } = useSearchContext();
  const { validate, fetchInfo } = useVehicle();
  const { vehicleNumber, vehicleValidation, isLoading } = state;

  const onSubmit = async () => {
    if (!vehicleNumber.trim() || !vehicleValidation?.isValid) return;
    await fetchInfo(vehicleNumber.trim());
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
          מה מספר הרכב שלך?
        </h1>
        <p className="text-xl text-gray-600">הכנס את מספר הרכב כדי לקבל חלקים מותאמים במיוחד עבורו</p>
        <div className="mt-4 text-sm text-blue-600 bg-blue-50 inline-block px-4 py-2 rounded-lg">
          <CheckCircle className="inline-block w-4 h-4 ml-1" />
          מחובר למאגר הרכבים הממשלתי של ישראל
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-xl p-8">
        <div className="space-y-6">
          <div className="relative">
            <input
              type="text"
              placeholder="הכנס מספר רכב (למשל: 123-45-678)"
              value={vehicleNumber}
              onChange={(e) => {
                dispatch({ type: 'SET_VEHICLE_NUMBER', value: e.target.value });
                if (e.target.value.trim()) validate(e.target.value);
                else dispatch({ type: 'SET_VEHICLE_VALIDATION', value: null });
              }}
              onKeyDown={(e) => e.key === 'Enter' && onSubmit()}
              className={`w-full px-6 py-4 text-lg border-2 rounded-xl focus:ring-2 focus:ring-blue-200 outline-none transition-all ${
                vehicleValidation?.isValid === false 
                  ? 'border-red-300 focus:border-red-500' 
                  : vehicleValidation?.isValid === true
                  ? 'border-green-300 focus:border-green-500'
                  : 'border-gray-200 focus:border-blue-500'
              }`}
            />
            <Car className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-6 h-6" />
            {vehicleValidation && (
              <div className="absolute left-12 top-1/2 transform -translate-y-1/2">
                {vehicleValidation.isValid ? (
                  <CheckCircle className="w-5 h-5 text-green-500" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-red-500" />
                )}
              </div>
            )}
          </div>

          {vehicleValidation && (
            <div className={`text-sm ${vehicleValidation.isValid ? 'text-green-600' : 'text-red-600'}`}>
              {vehicleValidation.message}
            </div>
          )}

          <button
            onClick={onSubmit}
            disabled={!vehicleValidation?.isValid || isLoading}
            className="w-full bg-gradient-to-r from-blue-600 to-orange-600 text-white px-8 py-4 rounded-xl font-semibold text-lg hover:from-blue-700 hover:to-orange-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl"
          >
            {isLoading ? (
              <div className="flex items-center justify-center">
                <Loader2 className="animate-spin h-6 w-6 ml-3" />
                מחפש פרטי רכב...
              </div>
            ) : (
              <>
                המשך לבחירת חלק
                <ArrowRight className="inline-block w-6 h-6 mr-2" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
