/**
 * Vehicle Service Tests
 * 
 * Tests the vehicle service layer including license validation,
 * data fetching from the Israeli government registry, and error handling.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'

// Mock the client
const mockDatastoreSearch = vi.fn()
vi.mock('./client', () => ({
    datastoreSearch: mockDatastoreSearch
}))

// Mock the mappers
const mockVehicleRecordToInfo = vi.fn()
vi.mock('./mappers', () => ({
    vehicleRecordToInfo: mockVehicleRecordToInfo
}))

import { VehicleService } from './service'

describe('VehicleService', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    describe('validateIsraeliLicenseNumber', () => {
        it('validates correct 7-digit format', () => {
            expect(VehicleService.validateIsraeliLicenseNumber('1234567')).toBe(true)
        })

        it('validates correct 8-digit format', () => {
            expect(VehicleService.validateIsraeliLicenseNumber('12345678')).toBe(true)
        })

        it('validates formatted license numbers', () => {
            expect(VehicleService.validateIsraeliLicenseNumber('123-45-67')).toBe(true)
            expect(VehicleService.validateIsraeliLicenseNumber('123-45-678')).toBe(true)
        })

        it('rejects short numbers', () => {
            expect(VehicleService.validateIsraeliLicenseNumber('123456')).toBe(false)
            expect(VehicleService.validateIsraeliLicenseNumber('12345')).toBe(false)
        })

        it('rejects long numbers', () => {
            expect(VehicleService.validateIsraeliLicenseNumber('123456789')).toBe(false)
            expect(VehicleService.validateIsraeliLicenseNumber('1234567890')).toBe(false)
        })

        it('rejects non-numeric characters', () => {
            expect(VehicleService.validateIsraeliLicenseNumber('12345ab')).toBe(false)
            expect(VehicleService.validateIsraeliLicenseNumber('abc1234')).toBe(false)
        })

        it('rejects empty strings', () => {
            expect(VehicleService.validateIsraeliLicenseNumber('')).toBe(false)
            expect(VehicleService.validateIsraeliLicenseNumber('   ')).toBe(false)
        })

        it('handles special characters correctly', () => {
            expect(VehicleService.validateIsraeliLicenseNumber('123-45-6')).toBe(false) // Too short after formatting
            expect(VehicleService.validateIsraeliLicenseNumber('123.45.67')).toBe(false) // Wrong separator
            expect(VehicleService.validateIsraeliLicenseNumber('123_45_67')).toBe(false) // Wrong separator
        })
    })

    describe('formatLicenseNumber', () => {
        it('formats 7-digit numbers correctly', () => {
            expect(VehicleService.formatLicenseNumber('1234567')).toBe('123-45-67')
        })

        it('formats 8-digit numbers correctly', () => {
            expect(VehicleService.formatLicenseNumber('12345678')).toBe('123-45-678')
        })

        it('preserves already formatted numbers', () => {
            expect(VehicleService.formatLicenseNumber('123-45-67')).toBe('123-45-67')
            expect(VehicleService.formatLicenseNumber('123-45-678')).toBe('123-45-678')
        })

        it('handles edge cases', () => {
            expect(VehicleService.formatLicenseNumber('')).toBe('')
            expect(VehicleService.formatLicenseNumber('123')).toBe('123') // Too short to format
            expect(VehicleService.formatLicenseNumber('123456789')).toBe('123456789') // Too long to format
        })

        it('trims whitespace before formatting', () => {
            expect(VehicleService.formatLicenseNumber('  1234567  ')).toBe('123-45-67')
        })
    })

    describe('searchVehicleByLicense', () => {
        it('finds and returns vehicle data', async () => {
            const mockApiResponse = {
                result: {
                    records: [{
                        license_number: '1234567',
                        manufacturer: 'TOYOTA',
                        model: 'COROLLA',
                        year: '2020'
                    }]
                }
            }

            const mockVehicleInfo = {
                license_number: '123-45-67',
                manufacturer: 'Toyota',
                model: 'Corolla',
                year: '2020',
                sub_model: null,
                engine_type: null,
                chassis_number: null
            }

            mockDatastoreSearch.mockResolvedValueOnce(mockApiResponse)
            mockVehicleRecordToInfo.mockReturnValueOnce(mockVehicleInfo)

            const result = await VehicleService.searchVehicleByLicense('1234567')

            expect(mockDatastoreSearch).toHaveBeenCalledWith({
                resource_id: expect.any(String),
                filters: { license_number: '1234567' },
                limit: 1
            })
            expect(mockVehicleRecordToInfo).toHaveBeenCalledWith(mockApiResponse.result.records[0])
            expect(result).toEqual(mockVehicleInfo)
        })

        it('returns null when no vehicle found', async () => {
            const mockApiResponse = {
                result: {
                    records: []
                }
            }

            mockDatastoreSearch.mockResolvedValueOnce(mockApiResponse)

            const result = await VehicleService.searchVehicleByLicense('9999999')

            expect(result).toBeNull()
            expect(mockVehicleRecordToInfo).not.toHaveBeenCalled()
        })

        it('returns null when API returns no result', async () => {
            const mockApiResponse = {
                result: null
            }

            mockDatastoreSearch.mockResolvedValueOnce(mockApiResponse)

            const result = await VehicleService.searchVehicleByLicense('1234567')

            expect(result).toBeNull()
        })

        it('handles API errors gracefully', async () => {
            const apiError = new Error('Government API unavailable')
            mockDatastoreSearch.mockRejectedValueOnce(apiError)

            await expect(VehicleService.searchVehicleByLicense('1234567')).rejects.toThrow('Government API unavailable')
        })

        it('handles network timeout errors', async () => {
            const timeoutError = new Error('Request timeout')
            mockDatastoreSearch.mockRejectedValueOnce(timeoutError)

            await expect(VehicleService.searchVehicleByLicense('1234567')).rejects.toThrow('Request timeout')
        })

        it('uses correct resource ID for government API', async () => {
            const mockApiResponse = {
                result: {
                    records: [{
                        license_number: '1234567',
                        manufacturer: 'HONDA',
                        model: 'CIVIC',
                        year: '2019'
                    }]
                }
            }

            mockDatastoreSearch.mockResolvedValueOnce(mockApiResponse)
            mockVehicleRecordToInfo.mockReturnValueOnce({
                license_number: '123-45-67',
                manufacturer: 'Honda',
                model: 'Civic',
                year: '2019'
            })

            await VehicleService.searchVehicleByLicense('1234567')

            expect(mockDatastoreSearch).toHaveBeenCalledWith({
                resource_id: '053cea08-09bc-40ec-8f7a-156f0677aff3',
                filters: { license_number: '1234567' },
                limit: 1
            })
        })

        it('normalizes license number before search', async () => {
            const mockApiResponse = {
                result: {
                    records: [{
                        license_number: '1234567',
                        manufacturer: 'MAZDA',
                        model: 'CX5',
                        year: '2021'
                    }]
                }
            }

            mockDatastoreSearch.mockResolvedValueOnce(mockApiResponse)
            mockVehicleRecordToInfo.mockReturnValueOnce({
                license_number: '123-45-67',
                manufacturer: 'Mazda',
                model: 'CX-5',
                year: '2021'
            })

            // Search with formatted number
            await VehicleService.searchVehicleByLicense('123-45-67')

            // Should call API with normalized (unformatted) number
            expect(mockDatastoreSearch).toHaveBeenCalledWith({
                resource_id: expect.any(String),
                filters: { license_number: '1234567' },
                limit: 1
            })
        })

        it('handles invalid license numbers', async () => {
            await expect(VehicleService.searchVehicleByLicense('')).rejects.toThrow()
            await expect(VehicleService.searchVehicleByLicense('123')).rejects.toThrow()
            await expect(VehicleService.searchVehicleByLicense('abc123')).rejects.toThrow()
        })

        it('handles API response structure variations', async () => {
            const mockApiResponse = {
                result: {
                    records: [{
                        license_number: '1234567',
                        manufacturer: 'KIA',
                        model: 'SPORTAGE',
                        year: '2022',
                        sub_model: 'LX',
                        engine_type: '2.4L',
                        chassis_number: 'KNDJF3A59N7123456'
                    }]
                }
            }

            const mockVehicleInfo = {
                license_number: '123-45-67',
                manufacturer: 'Kia',
                model: 'Sportage',
                sub_model: 'LX',
                year: '2022',
                engine_type: '2.4L',
                chassis_number: 'KNDJF3A59N7123456'
            }

            mockDatastoreSearch.mockResolvedValueOnce(mockApiResponse)
            mockVehicleRecordToInfo.mockReturnValueOnce(mockVehicleInfo)

            const result = await VehicleService.searchVehicleByLicense('1234567')

            expect(result).toEqual(mockVehicleInfo)
            expect(result?.sub_model).toBe('LX')
            expect(result?.engine_type).toBe('2.4L')
            expect(result?.chassis_number).toBe('KNDJF3A59N7123456')
        })
    })

    describe('Integration scenarios', () => {
        it('handles complete vehicle lookup flow', async () => {
            // Test the complete flow: validation -> formatting -> API call -> mapping
            const licenseNumber = '1234567'

            const mockApiResponse = {
                result: {
                    records: [{
                        license_number: licenseNumber,
                        manufacturer: 'HYUNDAI',
                        model: 'ELANTRA',
                        year: '2020',
                        sub_model: 'SE',
                        engine_type: '2.0L'
                    }]
                }
            }

            const mockVehicleInfo = {
                license_number: '123-45-67',
                manufacturer: 'Hyundai',
                model: 'Elantra',
                sub_model: 'SE',
                year: '2020',
                engine_type: '2.0L',
                chassis_number: null
            }

            mockDatastoreSearch.mockResolvedValueOnce(mockApiResponse)
            mockVehicleRecordToInfo.mockReturnValueOnce(mockVehicleInfo)

            // First validate
            expect(VehicleService.validateIsraeliLicenseNumber(licenseNumber)).toBe(true)

            // Then search
            const result = await VehicleService.searchVehicleByLicense(licenseNumber)

            // Verify result
            expect(result).toEqual(mockVehicleInfo)
            expect(VehicleService.formatLicenseNumber(licenseNumber)).toBe('123-45-67')
        })
    })
})
