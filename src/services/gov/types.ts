/**
 * Government Vehicle API Types
 * 
 * DTOs that match the backend contract for /api/gov/vehicle/:carNumber
 * These types align exactly with the backend VehicleDTO structure.
 */

export interface VehicleDTO {
    licenseNumber: string;
    manufacturer: string;
    model: string;
    year: number;
    color: string;
    vin: string;
    engine: string;
}

/**
 * API Error Response Structure
 */
export interface GovApiError {
    error: string;
    code?: string;
    timestamp?: string;
}

/**
 * Standard API Error Types
 */
export type GovApiErrorType = 'VEHICLE_NOT_FOUND' | 'SERVER_ERROR' | 'VALIDATION_ERROR' | 'NETWORK_ERROR';
