import { useCallback, useEffect } from 'react';
import { useSearchContext } from '../context/SearchProvider';
import { InstallationService } from '../../../services/installation/mockData';
import { InstallationService as InstallationServiceType } from '../context/searchTypes';

export function useInstallation() {
    const { state, dispatch } = useSearchContext();

    const loadInstallationServices = useCallback(async () => {
        if (!state.selectedPart) return;

        dispatch({ type: 'SET_LOADING', value: true });

        try {
            const services = await InstallationService.getInstallationServices(
                state.selectedPart,
                state.vehicleInfo
            );

            dispatch({ type: 'SET_INSTALLATION_SERVICES', services });
        } catch (error) {
            console.error('Error loading installation services:', error);
            dispatch({ type: 'SET_ERROR', message: 'Failed to load installation services' });
        } finally {
            dispatch({ type: 'SET_LOADING', value: false });
        }
    }, [state.selectedPart, state.vehicleInfo, dispatch]);

    const selectService = useCallback((service: InstallationServiceType) => {
        // Handle service selection - could redirect to external booking system
        console.log('Selected service:', service);
        // For now, just show a success message or redirect
        dispatch({ type: 'SET_STEP', step: 'RESULTS' });
    }, [dispatch]);

    const goBack = useCallback(() => {
        dispatch({ type: 'SET_STEP', step: 'RESULTS' });
    }, [dispatch]);

    const newSearch = useCallback(() => {
        dispatch({ type: 'RESET_FLOW' });
    }, [dispatch]);

    // Auto-load services when component mounts or selected part changes
    useEffect(() => {
        if (state.selectedPart && state.installationServices.length === 0) {
            loadInstallationServices();
        }
    }, [state.selectedPart, state.installationServices.length, loadInstallationServices]);

    return {
        services: state.installationServices,
        isLoading: state.isLoading,
        selectedPart: state.selectedPart,
        vehicleInfo: state.vehicleInfo,
        selectService,
        goBack,
        newSearch,
        loadInstallationServices
    };
}
