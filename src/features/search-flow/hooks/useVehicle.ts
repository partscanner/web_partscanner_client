import { useCallback } from 'react';
import { VehicleApiService } from '../../../services/vehicleApiService';
import { useSearchContext } from '../context/SearchProvider';

export function useVehicle() {
  const { state, dispatch } = useSearchContext();

  const validate = useCallback((value: string) => {
    const isValid = VehicleApiService.validateIsraeliLicenseNumber(value);
    dispatch({
      type: 'SET_VEHICLE_VALIDATION',
      value: isValid
        ? { isValid: true, message: 'מספר רכב תקין ✓' }
        : { isValid: false, message: 'מספר רכב לא תקין (צריך להיות 7-8 ספרות)' }
    });
  }, [dispatch]);

  const fetchInfo = useCallback(async (license: string) => {
    dispatch({ type: 'SET_LOADING', value: true });
    try {
      const info = await VehicleApiService.searchVehicleByLicense(license);
      dispatch({ type: 'SET_VEHICLE_INFO', info });
      dispatch({ type: 'SET_STEP', step: 'PART_SELECTION' });
    } catch (e) {
      console.error('Error fetching vehicle info:', e);
      dispatch({ type: 'SET_VEHICLE_INFO', info: null });
    } finally {
      dispatch({ type: 'SET_LOADING', value: false });
    }
  }, [dispatch]);

  const format = VehicleApiService.formatLicenseNumber;

  return { state, dispatch, validate, fetchInfo, format };
}
