/**
 * Government Vehicle Service Tests
 * 
 * Tests the GovService business logic layer including validation,
 * data orchestration, and error handling.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { GovService, GovServiceError } from './service'
import { VehicleDTO } from './types'
import { GovApiClientError } from './client'

// Mock the client
const mockGetVehicleByLicense = vi.fn()
vi.mock('./client', () => ({
    getVehicleByLicense: mockGetVehicleByLicense,
    GovApiClientError: class MockGovApiClientError extends Error {
        constructor(message: string, public type: string, public statusCode?: number) {
            super(message)
            this.name = 'GovApiClientError'
        }
    }
}))

describe('GovService', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    describe('validateIsraeliLicenseNumber', () => {
        it('validates correct 7-digit format', () => {
            expect(GovService.validateIsraeliLicenseNumber('1234567')).toBe(true)
        })

        it('validates correct 8-digit format', () => {
            expect(GovService.validateIsraeliLicenseNumber('12345678')).toBe(true)
        })

        it('validates formatted license numbers', () => {
            expect(GovService.validateIsraeliLicenseNumber('123-45-67')).toBe(true)
            expect(GovService.validateIsraeliLicenseNumber('123-45-678')).toBe(true)
        })

        it('validates numeric license numbers', () => {
            expect(GovService.validateIsraeliLicenseNumber(1234567)).toBe(true)
            expect(GovService.validateIsraeliLicenseNumber(12345678)).toBe(true)
        })

        it('rejects short numbers', () => {
            expect(GovService.validateIsraeliLicenseNumber('123456')).toBe(false)
            expect(GovService.validateIsraeliLicenseNumber('12345')).toBe(false)
        })

        it('rejects long numbers', () => {
            expect(GovService.validateIsraeliLicenseNumber('123456789')).toBe(false)
            expect(GovService.validateIsraeliLicenseNumber('1234567890')).toBe(false)
        })

        it('rejects non-numeric characters', () => {
            expect(GovService.validateIsraeliLicenseNumber('12345ab')).toBe(false)
            expect(GovService.validateIsraeliLicenseNumber('abc1234')).toBe(false)
        })

        it('rejects empty and null values', () => {
            expect(GovService.validateIsraeliLicenseNumber('')).toBe(false)
            expect(GovService.validateIsraeliLicenseNumber('   ')).toBe(false)
            expect(GovService.validateIsraeliLicenseNumber(null as any)).toBe(false)
            expect(GovService.validateIsraeliLicenseNumber(undefined as any)).toBe(false)
        })

        it('handles special characters correctly', () => {
            expect(GovService.validateIsraeliLicenseNumber('123-45-6')).toBe(false) // Too short after formatting
            expect(GovService.validateIsraeliLicenseNumber('123.45.67')).toBe(false) // Wrong separator
            expect(GovService.validateIsraeliLicenseNumber('123_45_67')).toBe(false) // Wrong separator
        })
    })

    describe('normalizeLicenseNumber', () => {
        it('removes hyphens and spaces', () => {
            expect(GovService.normalizeLicenseNumber('123-45-67')).toBe('1234567')
            expect(GovService.normalizeLicenseNumber('123 45 67')).toBe('1234567')
            expect(GovService.normalizeLicenseNumber('123 - 45 - 67')).toBe('1234567')
        })

        it('handles already normalized numbers', () => {
            expect(GovService.normalizeLicenseNumber('1234567')).toBe('1234567')
            expect(GovService.normalizeLicenseNumber('12345678')).toBe('12345678')
        })

        it('handles edge cases', () => {
            expect(GovService.normalizeLicenseNumber('')).toBe('')
            expect(GovService.normalizeLicenseNumber(null as any)).toBe('')
            expect(GovService.normalizeLicenseNumber(undefined as any)).toBe('')
        })
    })

    describe('formatLicenseNumber', () => {
        it('formats 7-digit numbers correctly', () => {
            expect(GovService.formatLicenseNumber('1234567')).toBe('123-45-67')
        })

        it('formats 8-digit numbers correctly', () => {
            expect(GovService.formatLicenseNumber('12345678')).toBe('123-45-678')
        })

        it('preserves already formatted numbers', () => {
            expect(GovService.formatLicenseNumber('123-45-67')).toBe('123-45-67')
            expect(GovService.formatLicenseNumber('123-45-678')).toBe('123-45-678')
        })

        it('handles edge cases gracefully', () => {
            expect(GovService.formatLicenseNumber('')).toBe('')
            expect(GovService.formatLicenseNumber('123')).toBe('123') // Too short to format
            expect(GovService.formatLicenseNumber('123456789')).toBe('123456789') // Too long to format
        })

        it('handles mixed formatting', () => {
            expect(GovService.formatLicenseNumber('123 45 67')).toBe('123-45-67')
            expect(GovService.formatLicenseNumber('123_45_678')).toBe('123-45-678')
        })

        it('formats numeric license numbers correctly', () => {
            expect(GovService.formatLicenseNumber(1234567)).toBe('123-45-67')
            expect(GovService.formatLicenseNumber(12345678)).toBe('123-45-678')
        })
    })

    describe('getVehicleByLicense', () => {
        const mockVehicleDTO: VehicleDTO = {
            licenseNumber: '1234567',
            manufacturer: 'TOYOTA',
            model: 'COROLLA',
            year: 2020,
            color: 'WHITE',
            vin: 'JTDBU4EE8B9123456',
            engine: '2ZR-FE'
        }

        describe('successful scenarios', () => {
            it('finds and returns vehicle data with 7-digit license', async () => {
                mockGetVehicleByLicense.mockResolvedValueOnce(mockVehicleDTO)

                const result = await GovService.getVehicleByLicense('1234567')

                expect(mockGetVehicleByLicense).toHaveBeenCalledWith('1234567')
                expect(result).toEqual({
                    ...mockVehicleDTO,
                    licenseNumber: '123-45-67' // Should be formatted
                })
            })

            it('finds and returns vehicle data with 8-digit license', async () => {
                const mockVehicle8Digit: VehicleDTO = {
                    ...mockVehicleDTO,
                    licenseNumber: '12345678'
                }
                mockGetVehicleByLicense.mockResolvedValueOnce(mockVehicle8Digit)

                const result = await GovService.getVehicleByLicense('12345678')

                expect(mockGetVehicleByLicense).toHaveBeenCalledWith('12345678')
                expect(result).toEqual({
                    ...mockVehicle8Digit,
                    licenseNumber: '123-45-678' // Should be formatted
                })
            })

            it('handles formatted input license numbers', async () => {
                mockGetVehicleByLicense.mockResolvedValueOnce(mockVehicleDTO)

                const result = await GovService.getVehicleByLicense('123-45-67')

                expect(mockGetVehicleByLicense).toHaveBeenCalledWith('1234567') // Normalized
                expect(result.licenseNumber).toBe('123-45-67')
            })

            it('handles numeric input license numbers', async () => {
                mockGetVehicleByLicense.mockResolvedValueOnce(mockVehicleDTO)

                const result = await GovService.getVehicleByLicense(1234567)

                expect(mockGetVehicleByLicense).toHaveBeenCalledWith('1234567') // Normalized
                expect(result.licenseNumber).toBe('123-45-67')
            })

            it('trims whitespace from input', async () => {
                mockGetVehicleByLicense.mockResolvedValueOnce(mockVehicleDTO)

                await GovService.getVehicleByLicense('  1234567  ')

                expect(mockGetVehicleByLicense).toHaveBeenCalledWith('1234567')
            })
        })

        describe('validation errors', () => {
            it('throws validation error for empty license number', async () => {
                await expect(GovService.getVehicleByLicense('')).rejects.toThrow(GovServiceError)
                await expect(GovService.getVehicleByLicense('')).rejects.toThrow('License number is required')

                try {
                    await GovService.getVehicleByLicense('')
                } catch (error) {
                    expect(error).toBeInstanceOf(GovServiceError)
                    expect((error as GovServiceError).type).toBe('VALIDATION_ERROR')
                }
            })

            it('throws validation error for null/undefined license number', async () => {
                await expect(GovService.getVehicleByLicense(null)).rejects.toThrow(GovServiceError)
                await expect(GovService.getVehicleByLicense(undefined)).rejects.toThrow(GovServiceError)
            })

            it('throws validation error for invalid format', async () => {
                const invalidNumbers = ['123', '12345678901', 'abc1234', '123-45-6', '123.45.67']

                for (const invalid of invalidNumbers) {
                    await expect(GovService.getVehicleByLicense(invalid)).rejects.toThrow(GovServiceError)

                    try {
                        await GovService.getVehicleByLicense(invalid)
                    } catch (error) {
                        expect(error).toBeInstanceOf(GovServiceError)
                        expect((error as GovServiceError).type).toBe('VALIDATION_ERROR')
                        expect((error as GovServiceError).message).toContain('Invalid Israeli license number format')
                    }
                }
            })
        })

        describe('client error handling', () => {
            it('converts client VEHICLE_NOT_FOUND error to service error', async () => {
                const clientError = new GovApiClientError('Vehicle not found', 'VEHICLE_NOT_FOUND', 404)
                mockGetVehicleByLicense.mockRejectedValueOnce(clientError)

                try {
                    await GovService.getVehicleByLicense('1234567')
                } catch (error) {
                    expect(error).toBeInstanceOf(GovServiceError)
                    expect((error as GovServiceError).type).toBe('VEHICLE_NOT_FOUND')
                    expect((error as GovServiceError).message).toBe('Vehicle not found')
                    expect((error as GovServiceError).originalError).toBe(clientError)
                }
            })

            it('converts client SERVER_ERROR to service error', async () => {
                const clientError = new GovApiClientError('Internal server error', 'SERVER_ERROR', 500)
                mockGetVehicleByLicense.mockRejectedValueOnce(clientError)

                try {
                    await GovService.getVehicleByLicense('1234567')
                } catch (error) {
                    expect(error).toBeInstanceOf(GovServiceError)
                    expect((error as GovServiceError).type).toBe('SERVER_ERROR')
                    expect((error as GovServiceError).message).toBe('Internal server error')
                }
            })

            it('converts client NETWORK_ERROR to service error', async () => {
                const clientError = new GovApiClientError('Network error', 'NETWORK_ERROR')
                mockGetVehicleByLicense.mockRejectedValueOnce(clientError)

                try {
                    await GovService.getVehicleByLicense('1234567')
                } catch (error) {
                    expect(error).toBeInstanceOf(GovServiceError)
                    expect((error as GovServiceError).type).toBe('NETWORK_ERROR')
                    expect((error as GovServiceError).message).toBe('Network error')
                }
            })
        })

        describe('unexpected error handling', () => {
            it('handles unexpected errors gracefully', async () => {
                const unexpectedError = new Error('Unexpected error')
                mockGetVehicleByLicense.mockRejectedValueOnce(unexpectedError)

                try {
                    await GovService.getVehicleByLicense('1234567')
                } catch (error) {
                    expect(error).toBeInstanceOf(GovServiceError)
                    expect((error as GovServiceError).type).toBe('SERVER_ERROR')
                    expect((error as GovServiceError).message).toContain('unexpected error')
                    expect((error as GovServiceError).originalError).toBe(unexpectedError)
                }
            })

            it('re-throws existing service errors', async () => {
                const serviceError = new GovServiceError('Custom service error', 'VALIDATION_ERROR')
                mockGetVehicleByLicense.mockRejectedValueOnce(serviceError)

                await expect(GovService.getVehicleByLicense('1234567')).rejects.toThrow(serviceError)
            })
        })

        describe('integration scenarios', () => {
            it('handles complete flow with formatted input and output', async () => {
                const mockResponse: VehicleDTO = {
                    licenseNumber: '1234567', // Unformatted from backend
                    manufacturer: 'HYUNDAI',
                    model: 'ELANTRA',
                    year: 2021,
                    color: 'BLUE',
                    vin: 'KMHL14JA8LA123456',
                    engine: '2.0L'
                }

                mockGetVehicleByLicense.mockResolvedValueOnce(mockResponse)

                // Input with formatting
                const result = await GovService.getVehicleByLicense('123-45-67')

                // Should normalize for API call
                expect(mockGetVehicleByLicense).toHaveBeenCalledWith('1234567')

                // Should format in response
                expect(result).toEqual({
                    ...mockResponse,
                    licenseNumber: '123-45-67'
                })
            })

            it('validates input before making API call', async () => {
                // Invalid input should not trigger API call
                await expect(GovService.getVehicleByLicense('invalid')).rejects.toThrow(GovServiceError)
                expect(mockGetVehicleByLicense).not.toHaveBeenCalled()
            })

            it('logs errors appropriately', async () => {
                const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => { })
                const unexpectedError = new Error('Network failure')
                mockGetVehicleByLicense.mockRejectedValueOnce(unexpectedError)

                try {
                    await GovService.getVehicleByLicense('1234567')
                } catch (error) {
                    // Should have logged the unexpected error
                    expect(consoleSpy).toHaveBeenCalledWith(
                        'Unexpected error in GovService.getVehicleByLicense:',
                        unexpectedError
                    )
                }

                consoleSpy.mockRestore()
            })
        })
    })
})
