import { useCallback } from 'react';
import { findOEMWithRetry } from '../../../services/oem/service';

export function useOEM() {
    const extractOEM = useCallback(async (
        vehicle: {
            model: string;
            subModel?: string;
            year: string;
            manufacturer?: string;
            vin?: string;
            engine?: string;
        },
        userQuery: string
    ) => {
        try {
            const result = await findOEMWithRetry(vehicle, userQuery);
            return result;
        } catch (error) {
            console.error('Error extracting OEM:', error);
            throw error;
        }
    }, []);

    return { extractOEM };
}
