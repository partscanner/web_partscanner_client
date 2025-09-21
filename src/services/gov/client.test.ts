/**
 * Government Vehicle API Client Tests
 * 
 * Tests the client layer that communicates with the backend GOV endpoint.
 * Focuses on HTTP communication, error handling, and DTO validation.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { getVehicleByLicense, GovApiClientError } from './client'
import { VehicleDTO } from './types'

// Mock fetch globally
const mockFetch = vi.fn()
global.fetch = mockFetch

// Mock environment config
vi.mock('../../config/env', () => ({
    env: {
        API_BASE_URL: 'http://localhost:3001/api'
    }
}))

describe('GovApiClient', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    const mockVehicleDTO: VehicleDTO = {
        licenseNumber: '1234567',
        manufacturer: 'TOYOTA',
        model: 'COROLLA',
        year: 2020,
        color: 'WHITE',
        vin: 'JTDBU4EE8B9123456',
        engine: '2ZR-FE'
    }

    const mockBackendResponse = {
        licenseNumber: 1234567, // Backend might return as number
        manufacturer: 'TOYOTA',
        model: 'COROLLA',
        year: 2020,
        color: 'WHITE',
        vin: 'JTDBU4EE8B9123456',
        engine: '2ZR-FE'
    }

    describe('successful responses', () => {
        it('makes correct API call and returns vehicle data', async () => {
            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: () => Promise.resolve(mockBackendResponse),
            })

            const result = await getVehicleByLicense('1234567')

            expect(mockFetch).toHaveBeenCalledWith(
                'http://localhost:3001/api/gov/vehicle/1234567',
                {
                    method: 'GET',
                    headers: {
                        'Accept': 'application/json',
                        'Content-Type': 'application/json',
                    },
                }
            )
            expect(result).toEqual(mockVehicleDTO) // Should convert number to string
        })

        it('handles encoded license numbers', async () => {
            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: () => Promise.resolve(mockVehicleDTO),
            })

            await getVehicleByLicense('123-45-67')

            expect(mockFetch).toHaveBeenCalledWith(
                'http://localhost:3001/api/gov/vehicle/123-45-67',
                expect.objectContaining({
                    method: 'GET'
                })
            )
        })

        it('handles special characters in license number', async () => {
            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: () => Promise.resolve(mockVehicleDTO),
            })

            await getVehicleByLicense('123/45/67')

            expect(mockFetch).toHaveBeenCalledWith(
                'http://localhost:3001/api/gov/vehicle/123%2F45%2F67',
                expect.objectContaining({
                    method: 'GET'
                })
            )
        })
    })

    describe('error handling', () => {
        describe('404 Not Found', () => {
            it('throws VEHICLE_NOT_FOUND error with JSON error message', async () => {
                mockFetch.mockResolvedValueOnce({
                    ok: false,
                    status: 404,
                    statusText: 'Not Found',
                    json: () => Promise.resolve({ error: 'Vehicle not found for license 1234567' }),
                })

                try {
                    await getVehicleByLicense('1234567')
                } catch (error) {
                    expect(error).toBeInstanceOf(GovApiClientError)
                    expect((error as GovApiClientError).type).toBe('VEHICLE_NOT_FOUND')
                    expect((error as GovApiClientError).statusCode).toBe(404)
                    expect((error as GovApiClientError).message).toBe('Vehicle not found for license 1234567')
                }
            })

            it('throws VEHICLE_NOT_FOUND error with fallback message', async () => {
                mockFetch.mockResolvedValueOnce({
                    ok: false,
                    status: 404,
                    statusText: 'Not Found',
                    json: () => Promise.reject(new Error('Invalid JSON')),
                })

                try {
                    await getVehicleByLicense('1234567')
                } catch (error) {
                    expect(error).toBeInstanceOf(GovApiClientError)
                    expect((error as GovApiClientError).type).toBe('VEHICLE_NOT_FOUND')
                    expect((error as GovApiClientError).message).toBe('HTTP 404 Not Found')
                }
            })
        })

        describe('400 Validation Error', () => {
            it('throws VALIDATION_ERROR for invalid input', async () => {
                mockFetch.mockResolvedValueOnce({
                    ok: false,
                    status: 400,
                    statusText: 'Bad Request',
                    json: () => Promise.resolve({
                        error: 'Invalid license number format',
                        code: 'VALIDATION_ERROR'
                    }),
                })

                try {
                    await getVehicleByLicense('invalid')
                } catch (error) {
                    expect(error).toBeInstanceOf(GovApiClientError)
                    expect((error as GovApiClientError).type).toBe('VALIDATION_ERROR')
                    expect((error as GovApiClientError).statusCode).toBe(400)
                    expect((error as GovApiClientError).message).toBe('Invalid license number format')
                }
            })
        })

        describe('5xx Server Errors', () => {
            const serverErrorCodes = [500, 502, 503]

            serverErrorCodes.forEach(statusCode => {
                it(`throws SERVER_ERROR for ${statusCode}`, async () => {
                    mockFetch.mockResolvedValueOnce({
                        ok: false,
                        status: statusCode,
                        statusText: 'Server Error',
                        json: () => Promise.resolve({ error: 'Internal server error' }),
                    })

                    try {
                        await getVehicleByLicense('1234567')
                    } catch (error) {
                        expect(error).toBeInstanceOf(GovApiClientError)
                        expect((error as GovApiClientError).type).toBe('SERVER_ERROR')
                        expect((error as GovApiClientError).statusCode).toBe(statusCode)
                    }
                })
            })
        })

        describe('Other HTTP Errors', () => {
            it('throws SERVER_ERROR for unknown status codes', async () => {
                mockFetch.mockResolvedValueOnce({
                    ok: false,
                    status: 418,
                    statusText: 'I\'m a teapot',
                    json: () => Promise.resolve({ error: 'Teapot error' }),
                })

                try {
                    await getVehicleByLicense('1234567')
                } catch (error) {
                    expect(error).toBeInstanceOf(GovApiClientError)
                    expect((error as GovApiClientError).type).toBe('SERVER_ERROR')
                    expect((error as GovApiClientError).statusCode).toBe(418)
                    expect((error as GovApiClientError).message).toBe('Teapot error')
                }
            })
        })
    })

    describe('network errors', () => {
        it('throws NETWORK_ERROR for fetch failures', async () => {
            mockFetch.mockRejectedValueOnce(new Error('Network failure'))

            try {
                await getVehicleByLicense('1234567')
            } catch (error) {
                expect(error).toBeInstanceOf(GovApiClientError)
                expect((error as GovApiClientError).type).toBe('NETWORK_ERROR')
                expect((error as GovApiClientError).message).toBe('Network error: Unable to connect to vehicle service')
                expect((error as GovApiClientError).originalError).toBeInstanceOf(Error)
            }
        })

        it('throws NETWORK_ERROR for timeout errors', async () => {
            const timeoutError = new Error('Request timeout')
            mockFetch.mockRejectedValueOnce(timeoutError)

            try {
                await getVehicleByLicense('1234567')
            } catch (error) {
                expect(error).toBeInstanceOf(GovApiClientError)
                expect((error as GovApiClientError).type).toBe('NETWORK_ERROR')
                expect((error as GovApiClientError).originalError).toBe(timeoutError)
            }
        })
    })

    describe('response validation', () => {
        it('throws SERVER_ERROR for invalid DTO structure - missing licenseNumber', async () => {
            const invalidDto = {
                // licenseNumber missing
                manufacturer: 'TOYOTA',
                model: 'COROLLA',
                year: 2020,
                color: 'WHITE',
                vin: 'JTDBU4EE8B9123456',
                engine: '2ZR-FE'
            }

            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: () => Promise.resolve(invalidDto),
            })

            try {
                await getVehicleByLicense('1234567')
            } catch (error) {
                expect(error).toBeInstanceOf(GovApiClientError)
                expect((error as GovApiClientError).type).toBe('SERVER_ERROR')
                expect((error as GovApiClientError).message).toContain('Invalid vehicle data structure')
            }
        })

        it('throws SERVER_ERROR for invalid DTO structure - missing manufacturer', async () => {
            const invalidDto = {
                licenseNumber: '1234567',
                // manufacturer missing
                model: 'COROLLA',
                year: 2020,
                color: 'WHITE',
                vin: 'JTDBU4EE8B9123456',
                engine: '2ZR-FE'
            }

            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: () => Promise.resolve(invalidDto),
            })

            try {
                await getVehicleByLicense('1234567')
            } catch (error) {
                expect(error).toBeInstanceOf(GovApiClientError)
                expect((error as GovApiClientError).type).toBe('SERVER_ERROR')
                expect((error as GovApiClientError).message).toContain('Invalid vehicle data structure')
            }
        })

        it('throws SERVER_ERROR for invalid DTO structure - missing model', async () => {
            const invalidDto = {
                licenseNumber: '1234567',
                manufacturer: 'TOYOTA',
                // model missing
                year: 2020,
                color: 'WHITE',
                vin: 'JTDBU4EE8B9123456',
                engine: '2ZR-FE'
            }

            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: () => Promise.resolve(invalidDto),
            })

            try {
                await getVehicleByLicense('1234567')
            } catch (error) {
                expect(error).toBeInstanceOf(GovApiClientError)
                expect((error as GovApiClientError).type).toBe('SERVER_ERROR')
                expect((error as GovApiClientError).message).toContain('Invalid vehicle data structure')
            }
        })

        it('accepts valid DTO with all required fields', async () => {
            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: () => Promise.resolve(mockVehicleDTO),
            })

            const result = await getVehicleByLicense('1234567')
            expect(result).toEqual(mockVehicleDTO)
        })

        it('converts numeric license number to string', async () => {
            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: () => Promise.resolve(mockBackendResponse), // Has numeric licenseNumber
            })

            const result = await getVehicleByLicense('1234567')
            expect(result.licenseNumber).toBe('1234567') // Should be converted to string
            expect(typeof result.licenseNumber).toBe('string')
        })
    })

    describe('edge cases', () => {
        it('handles malformed JSON responses', async () => {
            mockFetch.mockResolvedValueOnce({
                ok: false,
                status: 500,
                statusText: 'Internal Server Error',
                json: () => Promise.reject(new Error('Malformed JSON')),
            })

            try {
                await getVehicleByLicense('1234567')
            } catch (error) {
                expect(error).toBeInstanceOf(GovApiClientError)
                expect((error as GovApiClientError).type).toBe('SERVER_ERROR')
                expect((error as GovApiClientError).message).toBe('HTTP 500 Internal Server Error')
            }
        })

        it('re-throws custom client errors without modification', async () => {
            const customError = new GovApiClientError('Custom error', 'VALIDATION_ERROR', 400)

            // Simulate a custom error being thrown from within the client
            mockFetch.mockImplementationOnce(() => {
                throw customError
            })

            try {
                await getVehicleByLicense('1234567')
            } catch (error) {
                expect(error).toBe(customError) // Same instance
                expect(error).toBeInstanceOf(GovApiClientError)
                expect((error as GovApiClientError).type).toBe('VALIDATION_ERROR')
            }
        })

        it('handles empty response body correctly', async () => {
            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: () => Promise.resolve(null),
            })

            try {
                await getVehicleByLicense('1234567')
            } catch (error) {
                expect(error).toBeInstanceOf(GovApiClientError)
                expect((error as GovApiClientError).type).toBe('SERVER_ERROR')
                expect((error as GovApiClientError).message).toContain('Invalid vehicle data structure')
            }
        })
    })
})
