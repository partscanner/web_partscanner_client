import React from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowRight, CheckCircle, Loader2 } from 'lucide-react';
import { useVehicle } from '../hooks/useVehicle';
import { useSearchContext } from '../context/SearchProvider';
import VehicleInputField from '../components/VehicleInputField';
import { useIsMobile } from '../../../hooks/useIsMobile';

export default function VehicleInput() {
  const { t } = useTranslation();
  const { state, dispatch } = useSearchContext();
  const { validate, fetchInfo } = useVehicle();
  const { vehicleNumber, vehicleValidation, isLoading } = state;
  const isMobile = useIsMobile();

  const onSubmit = async () => {
    if (!vehicleNumber.trim() || !vehicleValidation?.isValid) return;
    await fetchInfo(vehicleNumber.trim());
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
          {t('vehicle.input.title')}
        </h1>
        <p className="text-xl text-gray-600">{t('vehicle.input.subtitle')}</p>
        <div className="mt-4 text-sm text-blue-600 bg-blue-50 inline-block px-4 py-2 rounded-lg">
          <CheckCircle className="inline-block w-4 h-4 ml-1" />
          {t('vehicle.input.governmentNotice')}
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-xl p-8">
        <div className="space-y-6">
          <VehicleInputField
            value={vehicleNumber}
            placeholder={t(
              isMobile
                ? 'vehicle.input.placeholderShort'
                : 'vehicle.input.placeholder'
            )}
            validation={vehicleValidation}
            onChange={(value) => {
              dispatch({ type: 'SET_VEHICLE_NUMBER', value });
              if (value.trim()) validate(value);
              else dispatch({ type: 'SET_VEHICLE_VALIDATION', value: null });
            }}
            onSubmit={onSubmit}
          />

          <button
            onClick={onSubmit}
            disabled={!vehicleValidation?.isValid || isLoading}
            className="w-full bg-gradient-to-r from-blue-600 to-orange-600 text-white px-8 py-4 rounded-xl font-semibold text-lg hover:from-blue-700 hover:to-orange-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl"
          >
            {isLoading ? (
              <div className="flex items-center justify-center">
                <Loader2 className="animate-spin h-6 w-6 ml-3" />
                {t('vehicle.input.searching')}
              </div>
            ) : (
              <>
                {t('vehicle.input.continueButton')}
                <ArrowRight className="inline-block w-6 h-6 mr-2" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
