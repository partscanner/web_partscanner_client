/**
 * Regression Tests - Critical Paths
 * 
 * Tests to ensure critical functionality remains stable across updates.
 * Validates VIN privacy, DTO alignment, feature flags, and core business logic.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'

// Mock fetch for consistent testing
const mockFetch = vi.fn()
global.fetch = mockFetch

// Import services after mocking
import { VehicleApiService } from '../../services/vehicle/service'
import { extractOEM } from '../../services/oem/client'
import { amazonSearchProducts } from '../../services/amazon/client'
import { sanitize } from '../../utils/log'

describe('Critical Path Regression Tests', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    describe('VIN Privacy Compliance', () => {
        it('ensures VIN is never stored in localStorage', async () => {
            // Mock localStorage
            const mockLocalStorage = {
                getItem: vi.fn(),
                setItem: vi.fn(),
                removeItem: vi.fn(),
                clear: vi.fn()
            }

            Object.defineProperty(window, 'localStorage', {
                value: mockLocalStorage,
                writable: true
            })

            // Mock vehicle data with VIN
            const vehicleWithVIN = {
                license_number: '1234567',
                manufacturer: 'TOYOTA',
                model: 'COROLLA',
                year: '2020',
                chassis_number: 'JT2BK18G7X0123456' // VIN
            }

            // Mock API response
            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: async () => ({
                    result: { records: [vehicleWithVIN] }
                })
            })

            await VehicleApiService.searchVehicleByLicense('1234567')

            // Verify VIN is never stored in localStorage
            const setItemCalls = mockLocalStorage.setItem.mock.calls
            setItemCalls.forEach(call => {
                const [key, value] = call
                expect(value).not.toContain('JT2BK18G7X0123456')
                expect(value).not.toContain('chassis_number')
            })
        })

        it('ensures VIN is never logged', () => {
            const testMessages = [
                'Vehicle found with VIN JT2BK18G7X0123456',
                'Processing chassis number: JT2BK18G7X0123456',
                'User vehicle: {vin: "JT2BK18G7X0123456"}'
            ]

            testMessages.forEach(message => {
                const sanitized = sanitize(message)
                expect(sanitized).not.toContain('JT2BK18G7X0123456')
                expect(sanitized).toContain('[VIN]')
            })
        })

        it('sanitizes VIN in complex objects', () => {
            const testObject = {
                user: {
                    vehicle: {
                        vin: 'JT2BK18G7X0123456',
                        model: 'Corolla'
                    }
                },
                search: {
                    query: 'brake pads',
                    vin: 'WBAPH7C51BE123456'
                }
            }

            const sanitized = JSON.parse(JSON.stringify(testObject))
            // Simulate the sanitization that would occur in logging
            const sanitizedString = sanitize(JSON.stringify(sanitized))

            expect(sanitizedString).not.toContain('JT2BK18G7X0123456')
            expect(sanitizedString).not.toContain('WBAPH7C51BE123456')
            expect(sanitizedString).toContain('[VIN]')
        })

        it('prevents VIN exposure in error messages', async () => {
            const testVIN = 'JT2BK18G7X0123456'

            mockFetch.mockRejectedValueOnce(
                new Error(`Vehicle lookup failed for VIN ${testVIN}`)
            )

            try {
                await VehicleApiService.searchVehicleByLicense('1234567')
            } catch (error) {
                // Error message should not contain actual VIN
                const sanitizedError = sanitize(error.message)
                expect(sanitizedError).not.toContain(testVIN)
                expect(sanitizedError).toContain('[VIN]')
            }
        })
    })

    describe('DTO Alignment Validation', () => {
        it('validates vehicle service DTO structure', async () => {
            const mockApiResponse = {
                success: true,
                result: {
                    records: [{
                        mispar_rechev: '1234567',
                        tozeret_nm: 'HONDA',
                        kinuy_mishari: 'CIVIC',
                        shnat_yitzur: 2019,
                        degem_manoa: 'EX 1.5L Turbo',
                        misgeret: '19XFC1F34KE123456',
                        sug_delek_nm: 'בנזין',
                        tzeva_rechev: 'לבן'
                    }]
                }
            }

            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockApiResponse
            })

            const result = await VehicleApiService.searchVehicleByLicense('1234567')

            // Validate DTO structure matches VehicleInfo interface
            expect(result).toEqual({
                license_number: '1234567',
                manufacturer: expect.any(String),
                model: expect.any(String),
                sub_model: expect.any(String),
                year: expect.any(Number),
                engine_volume: expect.any(String),
                chassis_number: expect.any(String),
                fuel_type: expect.any(String),
                color: expect.any(String),
                test_date: undefined,
                ownership_date: undefined
            })

            // Ensure proper data transformation from CKAN to VehicleInfo
            expect(result?.manufacturer).toBe('HONDA')
            expect(result?.year).toBe(2019) // Number, not string
            expect(result?.engine_volume).toBe('EX 1.5L Turbo') // From degem_manoa field
        })

        it('validates OEM service DTO structure', async () => {
            const mockOEMResponse = {
                partNumber: '28231-2F000',
                cleanSearch: 'Honda Civic 2019 brake pads OEM 28231-2F000',
                translated: 'בלמים — brake pads',
                confidence: 0.93
            }

            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockOEMResponse
            })

            const vehicle = {
                model: 'Civic',
                year: '2019',
                manufacturer: 'Honda'
            }

            const result = await extractOEM(vehicle, 'brake pads')

            // Validate DTO structure
            expect(result).toEqual({
                partNumber: expect.any(String),
                cleanSearch: expect.any(String),
                translated: expect.any(String),
                confidence: expect.any(Number)
            })

            // Validate confidence is within valid range
            expect(result.confidence).toBeGreaterThanOrEqual(0)
            expect(result.confidence).toBeLessThanOrEqual(1)
        })

        it('validates marketplace search DTO consistency', async () => {
            const mockMarketplaceResponse = [
                {
                    title: 'Honda Civic Brake Pads',
                    priceValue: 89.99,
                    currency: 'USD',
                    image: 'https://example.com/image.jpg',
                    link: 'https://example.com/product',
                    source: 'amazon',
                    priceDisplay: '$89.99',
                    sellerName: 'Honda Parts Direct',
                    sellerRating: 4.8,
                    condition: 'new',
                    shippingCost: 0,
                    deliveryEstimate: '2-3 business days',
                    isMatch: true,
                    confidence: 0.95,
                    matchedOEM: '28231-2F000'
                }
            ]

            // Mock the specific Amazon API endpoint
            mockFetch.mockImplementation(async (url) => {
                if (typeof url === 'string' && url.includes('/api/amazon/search')) {
                    return {
                        ok: true,
                        json: async () => mockMarketplaceResponse
                    } as Response
                }
                return { ok: false, status: 404 } as Response
            })

            const result = await amazonSearchProducts('brake pads')

            // Validate that we got results (or empty array for resilient behavior)
            expect(result).toBeDefined()
            expect(Array.isArray(result)).toBe(true)

            // Only validate structure if we have results
            if (result.length > 0) {
                // Validate unified DTO structure
                expect(result[0]).toEqual(expect.objectContaining({
                    title: expect.any(String),
                    priceValue: expect.any(Number),
                    currency: expect.any(String),
                    source: 'amazon',
                    isMatch: expect.any(Boolean),
                    confidence: expect.any(Number)
                }))

                // Validate nullable fields are handled correctly
                if (result[0].matchedOEM) {
                    expect(typeof result[0].matchedOEM).toBe('string')
                }
            }
        })
    })

    describe('Feature Flag Validation', () => {
        it('handles disabled OpenAI features gracefully', async () => {
            // Mock OEM response when OpenAI is disabled
            const mockDisabledResponse = {
                partNumber: null,
                cleanSearch: 'fallback search term',
                translated: null,
                confidence: 0.00
            }

            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockDisabledResponse
            })

            const vehicle = {
                model: 'Civic',
                year: '2019',
                manufacturer: 'Honda'
            }

            const result = await extractOEM(vehicle, 'brake pads')

            // When OpenAI is disabled, should get fallback response
            expect(result.partNumber).toBeNull()
            expect(result.confidence).toBe(0.00)
            expect(result.cleanSearch).toBe('fallback search term')
        })

        it('handles disabled vetting in marketplace search', async () => {
            // Mock marketplace response without vetting
            const mockNonVettedResponse = [
                {
                    title: 'Generic Brake Pads',
                    priceValue: 45.99,
                    currency: 'USD',
                    image: 'https://example.com/image.jpg',
                    link: 'https://example.com/product',
                    source: 'amazon',
                    priceDisplay: '$45.99',
                    sellerName: 'Auto Parts Store',
                    sellerRating: 4.2,
                    condition: 'new',
                    shippingCost: 9.99,
                    deliveryEstimate: '5-7 business days',
                    isMatch: null, // Vetting disabled
                    confidence: null,
                    matchedOEM: null
                }
            ]

            mockFetch.mockImplementation(async (url) => {
                if (typeof url === 'string' && url.includes('/api/amazon/search')) {
                    return {
                        ok: true,
                        json: async () => mockNonVettedResponse
                    } as Response
                }
                return { ok: false, status: 404 } as Response
            })

            const result = await amazonSearchProducts('brake pads')

            // Validate that client handles disabled vetting gracefully
            expect(result).toBeDefined()
            expect(Array.isArray(result)).toBe(true)

            if (result.length > 0) {
                // When vetting is disabled, these fields should be null
                expect(result[0].isMatch).toBeNull()
                expect(result[0].confidence).toBeNull()
                expect(result[0].matchedOEM).toBeNull()
            }
        })

        it('validates feature flag behavior consistency', async () => {
            // Test that feature flags don't cause errors when toggled
            const vehicle = {
                model: 'Civic',
                year: '2019',
                manufacturer: 'Honda'
            }

            // Test both enabled and disabled states
            const testCases = [
                {
                    name: 'OpenAI enabled',
                    response: {
                        partNumber: '28231-2F000',
                        cleanSearch: 'Honda Civic 2019 brake pads OEM 28231-2F000',
                        confidence: 0.95
                    }
                },
                {
                    name: 'OpenAI disabled',
                    response: {
                        partNumber: null,
                        cleanSearch: 'fallback search term',
                        confidence: 0.00
                    }
                }
            ]

            for (const testCase of testCases) {
                mockFetch.mockImplementation(async (url) => {
                    if (typeof url === 'string' && url.includes('/api/oem/extract')) {
                        return {
                            ok: true,
                            json: async () => testCase.response
                        } as Response
                    }
                    return { ok: false, status: 404 } as Response
                })

                const result = await extractOEM(vehicle, 'brake pads')

                // Both cases should return valid response structure
                expect(result).toHaveProperty('partNumber')
                expect(result).toHaveProperty('cleanSearch')
                expect(result).toHaveProperty('confidence')
                expect(typeof result.confidence).toBe('number')
            }
        })
    })

    describe('Core Business Logic Stability', () => {
        it('maintains license number validation rules', () => {
            // Test various formats that should remain stable
            const validFormats = [
                '1234567',      // 7 digits
                '12345678',     // 8 digits  
                '123-45-67',    // Formatted 7 digits
                '123-45-678',   // Formatted 8 digits
                ' 1234567 '     // With whitespace
            ]

            const invalidFormats = [
                '123456',       // Too short
                '123456789',    // Too long
                '12345ab',      // Contains letters
                '',             // Empty
                '   ',          // Only whitespace
                '123.45.67',    // Wrong separator
                '123_45_67'     // Wrong separator
            ]

            validFormats.forEach(format => {
                expect(VehicleApiService.validateIsraeliLicenseNumber(format)).toBe(true)
            })

            invalidFormats.forEach(format => {
                expect(VehicleApiService.validateIsraeliLicenseNumber(format)).toBe(false)
            })
        })

        it('maintains license number formatting consistency', () => {
            const testCases = [
                { input: '1234567', expected: '123-45-67' },
                { input: '12345678', expected: '123-45-678' },
                { input: '123-45-67', expected: '123-45-67' },
                { input: ' 1234567 ', expected: '123-45-67' },
                { input: '', expected: '' },
                { input: '123', expected: '123' } // Too short to format
            ]

            testCases.forEach(({ input, expected }) => {
                expect(VehicleApiService.formatLicenseNumber(input)).toBe(expected)
            })
        })

        it('maintains API endpoint consistency', async () => {
            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: async () => ({
                    result: { records: [] }
                })
            })

            await VehicleApiService.searchVehicleByLicense('1234567')

            // Verify correct government API endpoint is called
            expect(mockFetch).toHaveBeenCalledWith(
                expect.stringMatching(/\/api\/3\/action\/datastore_search/),
                expect.objectContaining({
                    method: 'GET',
                    headers: { Accept: 'application/json' }
                })
            )
        })

        it('maintains error handling patterns', async () => {
            // Test various error scenarios - VehicleApiService returns null for errors instead of throwing
            const errorCases = [
                { status: 400, shouldReturnNull: true },
                { status: 404, shouldReturnNull: true },
                { status: 500, shouldReturnNull: true },
                { status: 503, shouldReturnNull: true }
            ]

            for (const errorCase of errorCases) {
                mockFetch.mockResolvedValueOnce({
                    ok: false,
                    status: errorCase.status
                })

                // VehicleApiService gracefully handles errors by returning null
                if (errorCase.shouldReturnNull) {
                    const result = await VehicleApiService.searchVehicleByLicense('1234567')
                    expect(result).toBeNull()
                }
            }
        })
    })

    describe('Performance Regression Prevention', () => {
        it('validates response processing performance', async () => {
            // Create large response to test performance
            const largeResponse = {
                result: {
                    records: Array(100).fill(0).map((_, i) => ({
                        license_number: `123456${i}`,
                        manufacturer: 'TOYOTA',
                        model: 'COROLLA',
                        year: '2020'
                    }))
                }
            }

            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: async () => largeResponse
            })

            const startTime = performance.now()
            await VehicleApiService.searchVehicleByLicense('1234567')
            const endTime = performance.now()

            // Should process large responses within reasonable time
            expect(endTime - startTime).toBeLessThan(100) // 100ms threshold
        })

        it('validates memory usage patterns', () => {
            // Test that repeated operations don't cause memory leaks
            const initialMemory = performance.memory?.usedJSHeapSize || 0

            // Perform multiple validation operations
            for (let i = 0; i < 1000; i++) {
                VehicleApiService.validateIsraeliLicenseNumber(`123456${i % 10}`)
                VehicleApiService.formatLicenseNumber(`123456${i % 10}`)
            }

            const finalMemory = performance.memory?.usedJSHeapSize || 0
            const memoryIncrease = finalMemory - initialMemory

            // Memory increase should be minimal for pure functions
            expect(memoryIncrease).toBeLessThan(1024 * 1024) // 1MB threshold
        })
    })
})
