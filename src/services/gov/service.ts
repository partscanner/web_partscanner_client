/**
 * Government Vehicle Service
 * 
 * Orchestrates vehicle data fetching with validation and business logic.
 * Follows Manager-First pattern: handles all vehicle-related operations.
 */

import { getVehicleByLicense as clientGetVehicleByLicense, GovApiClientError } from './client';
import { VehicleDTO, GovApiErrorType } from './types';

/**
 * Service error class for business logic failures
 */
export class GovServiceError extends Error {
    constructor(
        message: string,
        public readonly type: GovApiErrorType,
        public readonly originalError?: unknown
    ) {
        super(message);
        this.name = 'GovServiceError';
    }
}

/**
 * Government Vehicle Service
 * 
 * Provides high-level vehicle operations with validation and error handling.
 */
export class GovService {

    /**
     * Validates Israeli license number format
     * 
     * @param licenseNumber - Raw license number input (string or number)
     * @returns boolean - True if valid format
     */
    static validateIsraeliLicenseNumber(licenseNumber: string | number | null | undefined): boolean {
        if (!licenseNumber && licenseNumber !== 0) {
            return false;
        }

        // Use our normalize method for consistent handling
        const cleaned = this.normalizeLicenseNumber(licenseNumber);

        // Must be 7-8 digits only
        if (cleaned.length < 7 || cleaned.length > 8) {
            return false;
        }

        // Must be all digits
        return /^\d+$/.test(cleaned);
    }

    /**
     * Normalizes license number for API calls
     * 
     * @param licenseNumber - Raw license number input (string or number)
     * @returns string - Cleaned license number (digits only)
     */
    static normalizeLicenseNumber(licenseNumber: string | number | null | undefined): string {
        return String(licenseNumber || '').replace(/[-\s]/g, '');
    }

    /**
     * Formats license number for display
     * 
     * @param licenseNumber - Raw license number (string or number)
     * @returns string - Formatted license number (XXX-XX-XX or XXX-XX-XXX)
     */
    static formatLicenseNumber(licenseNumber: string | number | null | undefined): string {
        const clean = this.normalizeLicenseNumber(licenseNumber);

        if (clean.length === 7) {
            return `${clean.slice(0, 3)}-${clean.slice(3, 5)}-${clean.slice(5, 7)}`;
        }

        if (clean.length === 8) {
            return `${clean.slice(0, 3)}-${clean.slice(3, 5)}-${clean.slice(5, 8)}`;
        }

        return licenseNumber; // Return as-is if not standard format
    }

    /**
     * Get vehicle data by license number
     * 
     * @param licenseNumber - Israeli license number (7-8 digits, string or number)
     * @returns Promise<VehicleDTO> - Complete vehicle information
     * @throws GovServiceError - For validation or API failures
     */
    static async getVehicleByLicense(licenseNumber: string | number | null | undefined): Promise<VehicleDTO> {
        try {
            // Input validation
            if (!licenseNumber && licenseNumber !== 0) {
                throw new GovServiceError(
                    'License number is required',
                    'VALIDATION_ERROR'
                );
            }

            const trimmedInput = String(licenseNumber).trim();
            if (!this.validateIsraeliLicenseNumber(trimmedInput)) {
                throw new GovServiceError(
                    'Invalid Israeli license number format (must be 7-8 digits)',
                    'VALIDATION_ERROR'
                );
            }

            // Normalize for API call
            const normalizedLicense = this.normalizeLicenseNumber(trimmedInput);

            // Call backend via client
            const vehicleData = await clientGetVehicleByLicense(normalizedLicense);

            // Business logic: ensure license number is properly formatted in response
            return {
                ...vehicleData,
                licenseNumber: this.formatLicenseNumber(vehicleData.licenseNumber),
            };

        } catch (error) {
            // Re-throw our service errors
            if (error instanceof GovServiceError) {
                throw error;
            }

            // Convert client errors to service errors
            if (error instanceof GovApiClientError) {
                throw new GovServiceError(error.message, error.type, error);
            }

            // Handle unexpected errors
            console.error('Unexpected error in GovService.getVehicleByLicense:', error);
            throw new GovServiceError(
                'An unexpected error occurred while fetching vehicle data',
                'SERVER_ERROR',
                error
            );
        }
    }
}
