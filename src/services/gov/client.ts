/**
 * Government Vehicle API Client
 * 
 * Handles communication with the backend GOV vehicle endpoint.
 * Follows frontend architecture: no React imports, framework-agnostic.
 */

import { env } from '../../config/env';
import { VehicleDTO, GovApiError, GovApiErrorType } from './types';

/**
 * Raw backend response structure (may have mixed types)
 */
interface BackendVehicleResponse {
    licenseNumber: string | number;
    manufacturer: string;
    model: string;
    year: number;
    color: string;
    vin: string;
    engine: string;
}

/**
 * Client error class for GOV API failures
 */
export class GovApiClientError extends Error {
    constructor(
        message: string,
        public readonly type: GovApiErrorType,
        public readonly statusCode?: number,
        public readonly originalError?: unknown
    ) {
        super(message);
        this.name = 'GovApiClientError';
    }
}

/**
 * Fetch vehicle data by license number from the backend
 * 
 * @param carNumber - Israeli license number (7-8 digits)
 * @returns Promise<VehicleDTO> - Clean vehicle data
 * @throws GovApiClientError - For API failures
 */
export async function getVehicleByLicense(carNumber: string): Promise<VehicleDTO> {
    try {
        const url = `${env.API_BASE_URL}/gov/vehicle/${encodeURIComponent(carNumber)}`;

        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
            },
        });

        // Handle different error status codes
        if (!response.ok) {
            const errorData: GovApiError = await response.json().catch(() => ({
                error: `HTTP ${response.status} ${response.statusText}`,
            }));

            switch (response.status) {
                case 404:
                    throw new GovApiClientError(
                        errorData.error || 'Vehicle not found',
                        'VEHICLE_NOT_FOUND',
                        404
                    );
                case 400:
                    throw new GovApiClientError(
                        errorData.error || 'Invalid license number format',
                        'VALIDATION_ERROR',
                        400
                    );
                case 500:
                case 502:
                case 503:
                    throw new GovApiClientError(
                        errorData.error || 'Internal server error',
                        'SERVER_ERROR',
                        response.status
                    );
                default:
                    throw new GovApiClientError(
                        errorData.error || `HTTP ${response.status} ${response.statusText}`,
                        'SERVER_ERROR',
                        response.status
                    );
            }
        }

        const backendData: BackendVehicleResponse = await response.json();

        // Basic validation of returned data structure
        if ((backendData.licenseNumber === null || backendData.licenseNumber === undefined) ||
            !backendData.manufacturer || !backendData.model) {
            throw new GovApiClientError(
                'Invalid vehicle data structure received from backend',
                'SERVER_ERROR'
            );
        }

        // Convert to standardized DTO with string license number
        const vehicleData: VehicleDTO = {
            ...backendData,
            licenseNumber: String(backendData.licenseNumber)
        };

        return vehicleData;

    } catch (error) {
        // Re-throw our custom errors
        if (error instanceof GovApiClientError) {
            throw error;
        }

        // Handle network errors and other fetch failures
        throw new GovApiClientError(
            'Network error: Unable to connect to vehicle service',
            'NETWORK_ERROR',
            undefined,
            error
        );
    }
}
