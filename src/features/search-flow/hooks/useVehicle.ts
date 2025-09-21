import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { GovService, GovServiceError } from '../../../services/gov/service';
import { useSearchContext } from '../context/SearchProvider';

export function useVehicle() {
  const { state, dispatch } = useSearchContext();
  const { t } = useTranslation();

  const validate = useCallback((value: string) => {
    const isValid = GovService.validateIsraeliLicenseNumber(value);
    dispatch({
      type: 'SET_VEHICLE_VALIDATION',
      value: isValid
        ? { isValid: true, message: t('vehicle.input.validNumber') }
        : { isValid: false, message: t('vehicle.input.invalidNumber') }
    });
  }, [dispatch, t]);

  const fetchInfo = useCallback(async (license: string) => {
    dispatch({ type: 'SET_LOADING', value: true });
    try {
      const vehicleDTO = await GovService.getVehicleByLicense(license);

      // 🐛 DEBUG: Log the complete vehicle data received from GOV service
      console.log('🚗 [useVehicle] Received vehicleDTO from GOV service:', {
        ...vehicleDTO,
        vin: vehicleDTO.vin ? `${vehicleDTO.vin.substring(0, 4)}****` : 'undefined', // Mask VIN for privacy
        engine: vehicleDTO.engine
      });

      // Vehicle found, proceed to next step
      dispatch({ type: 'SET_VEHICLE_INFO', info: vehicleDTO });

      // 🐛 DEBUG: Log what we're dispatching to context
      console.log('🔄 [useVehicle] Dispatching SET_VEHICLE_INFO with:', {
        type: 'SET_VEHICLE_INFO',
        info: {
          ...vehicleDTO,
          vin: vehicleDTO.vin ? `${vehicleDTO.vin.substring(0, 4)}****` : 'undefined',
          engine: vehicleDTO.engine
        }
      });

      dispatch({ type: 'SET_STEP', step: 'PART_SELECTION' });
    } catch (error) {
      console.error('Error fetching vehicle info:', error);

      // Handle different error types with appropriate i18n messages
      if (error instanceof GovServiceError) {
        let errorMessage: string;

        switch (error.type) {
          case 'VEHICLE_NOT_FOUND':
            errorMessage = t('vehicle.error.notFound');
            break;
          case 'VALIDATION_ERROR':
            errorMessage = t('vehicle.error.validation');
            break;
          case 'SERVER_ERROR':
            errorMessage = t('vehicle.error.server');
            break;
          case 'NETWORK_ERROR':
            errorMessage = t('vehicle.error.network');
            break;
          default:
            errorMessage = t('vehicle.error.server');
        }

        dispatch({ type: 'SET_ERROR', message: errorMessage });
      } else {
        // Fallback for unexpected errors
        dispatch({ type: 'SET_ERROR', message: t('vehicle.error.server') });
      }
    } finally {
      dispatch({ type: 'SET_LOADING', value: false });
    }
  }, [dispatch, t]);

  const format = GovService.formatLicenseNumber;

  return { state, dispatch, validate, fetchInfo, format };
}
