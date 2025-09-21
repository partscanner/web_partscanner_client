/**
 * Backend Contract Integration Tests
 * 
 * Tests the integration between frontend services and backend endpoints
 * to validate API contracts, request/response formats, and data flow.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

// Mock fetch for integration tests
const mockFetch = vi.fn()
global.fetch = mockFetch

// Import services after mocking fetch
import { VehicleApiService } from '../../services/vehicle/service'
import { extractOEM } from '../../services/oem/client'
import { amazonSearchProducts } from '../../services/amazon/client'
import { ebaySearchProducts } from '../../services/ebay/client'
import { temuSearchProducts } from '../../services/temu/client'

describe('Backend Contract Integration Tests', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    afterEach(() => {
        vi.clearAllMocks()
    })

    describe('Vehicle Registry API Contract', () => {
        it('validates government vehicle registry request format', async () => {
            const mockResponse = {
                result: {
                    records: [{
                        license_number: '1234567',
                        manufacturer: 'TOYOTA',
                        model: 'COROLLA',
                        year: '2020',
                        sub_model: 'LE',
                        engine_type: '1.8L',
                        chassis_number: 'JTDKARFU3L2123456'
                    }]
                }
            }

            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockResponse
            })

            await VehicleApiService.searchVehicleByLicense('1234567')

            // Validate API call format matches backend contract
            expect(mockFetch).toHaveBeenCalledWith('/api/3/action/datastore_search', {
                method: 'GET',
                headers: { Accept: 'application/json' },
                body: expect.any(String)
            })

            const requestBody = JSON.parse(mockFetch.mock.calls[0][1].body)
            expect(requestBody).toEqual({
                resource_id: '053cea08-09bc-40ec-8f7a-156f0677aff3',
                filters: { license_number: '1234567' },
                limit: 1
            })
        })

        it('handles government API response structure correctly', async () => {
            const mockApiResponse = {
                result: {
                    records: [{
                        license_number: '1234567',
                        manufacturer: 'HONDA',
                        model: 'CIVIC',
                        year: '2019',
                        sub_model: 'EX',
                        engine_type: '1.5L Turbo',
                        chassis_number: '19XFC1F34KE123456'
                    }]
                }
            }

            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockApiResponse
            })

            const result = await VehicleApiService.searchVehicleByLicense('1234567')

            // Validate the response is properly mapped
            expect(result).toEqual({
                license_number: '123-45-67',
                manufacturer: 'Honda',
                model: 'Civic',
                sub_model: 'EX',
                year: '2019',
                engine_type: '1.5L Turbo',
                chassis_number: '19XFC1F34KE123456'
            })
        })

        it('handles empty results correctly', async () => {
            const mockApiResponse = {
                result: {
                    records: []
                }
            }

            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockApiResponse
            })

            const result = await VehicleApiService.searchVehicleByLicense('9999999')
            expect(result).toBeNull()
        })
    })

    describe('OEM Extraction API Contract', () => {
        it('validates OEM extraction request format', async () => {
            const mockResponse = {
                partNumber: '28231-2F000',
                cleanSearch: 'Kia Sportage 2017 turbo core OEM 28231-2F000',
                translated: 'טורבו קוֹר — turbo core',
                confidence: 0.93
            }

            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockResponse
            })

            const vehicle = {
                model: 'Sportage',
                subModel: 'LX',
                year: '2017',
                manufacturer: 'Kia',
                vin: 'KNAFX4A61F5123456',
                engine: '2.0 CRDi'
            }

            await extractOEM(vehicle, 'turbo core')

            // Validate request format matches backend contract
            expect(mockFetch).toHaveBeenCalledWith('/api/oem/extract', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    model: 'Sportage',
                    subModel: 'LX',
                    year: '2017',
                    manufacturer: 'Kia',
                    userQuery: 'turbo core',
                    vin: 'KNAFX4A61F5123456',
                    engine: '2.0 CRDi'
                })
            })
        })

        it('handles OEM extraction response correctly', async () => {
            const mockResponse = {
                partNumber: '28231-2F000',
                cleanSearch: 'Kia Sportage 2017 turbo core OEM 28231-2F000',
                translated: 'טורבו קוֹר — turbo core',
                confidence: 0.93
            }

            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockResponse
            })

            const vehicle = {
                model: 'Sportage',
                year: '2017',
                manufacturer: 'Kia'
            }

            const result = await extractOEM(vehicle, 'turbo core')

            expect(result).toEqual(mockResponse)
        })

        it('handles OEM service errors correctly', async () => {
            mockFetch.mockResolvedValueOnce({
                ok: false,
                status: 500
            })

            const vehicle = {
                model: 'Sportage',
                year: '2017',
                manufacturer: 'Kia'
            }

            await expect(extractOEM(vehicle, 'turbo core')).rejects.toThrow('OEM service failed')
        })
    })

    describe('Marketplace Search API Contracts', () => {
        const testSearchContract = async (searchFunction: Function, endpoint: string) => {
            const mockResponse = [
                {
                    title: 'Test Part',
                    priceValue: 99.99,
                    currency: 'USD',
                    image: 'https://example.com/image.jpg',
                    link: 'https://example.com/product',
                    source: endpoint.split('/')[2], // extract platform from endpoint
                    priceDisplay: '$99.99',
                    sellerName: 'Test Seller',
                    sellerRating: 4.5,
                    condition: 'new',
                    shippingCost: 9.99,
                    deliveryEstimate: '2-3 business days',
                    isMatch: true,
                    confidence: 0.95,
                    matchedOEM: '28231-2F000'
                }
            ]

            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockResponse
            })

            const result = await searchFunction('test part', {
                page: 1,
                country: 'US',
                make: 'Kia',
                model: 'Sportage',
                year: '2017',
                engine: '2.0L',
                vin: 'KNAFX4A61F5123456',
                oemNumbers: ['28231-2F000']
            })

            // Validate request format
            const expectedUrl = new URL(`${endpoint}`, 'http://localhost:3001')
            expectedUrl.searchParams.set('searchClean', 'test part')
            expectedUrl.searchParams.set('page', '1')
            expectedUrl.searchParams.set('country', 'US')
            expectedUrl.searchParams.set('make', 'Kia')
            expectedUrl.searchParams.set('model', 'Sportage')
            expectedUrl.searchParams.set('year', '2017')
            expectedUrl.searchParams.set('engine', '2.0L')
            expectedUrl.searchParams.set('vin', 'KNAFX4A61F5123456')
            expectedUrl.searchParams.append('oemNumbers[]', '28231-2F000')

            expect(mockFetch).toHaveBeenCalledWith(
                expectedUrl.toString(),
                expect.objectContaining({
                    method: 'GET',
                    headers: { Accept: 'application/json' }
                })
            )

            // Validate response structure matches unified DTO
            expect(result).toHaveLength(1)
            expect(result[0]).toEqual(expect.objectContaining({
                title: expect.any(String),
                priceValue: expect.any(Number),
                currency: expect.any(String),
                image: expect.any(String),
                link: expect.any(String),
                source: expect.any(String),
                priceDisplay: expect.any(String),
                sellerName: expect.any(String),
                sellerRating: expect.any(Number),
                condition: expect.any(String),
                shippingCost: expect.any(Number),
                deliveryEstimate: expect.any(String),
                isMatch: expect.any(Boolean),
                confidence: expect.any(Number),
                matchedOEM: expect.any(String)
            }))

            return result
        }

        it('validates Amazon search API contract', async () => {
            const result = await testSearchContract(amazonSearchProducts, '/api/amazon/search')
            expect(result[0].source).toBe('amazon')
        })

        it('validates eBay search API contract', async () => {
            const result = await testSearchContract(ebaySearchProducts, '/api/ebay/search')
            expect(result[0].source).toBe('ebay')
        })

        it('validates Temu search API contract', async () => {
            const result = await testSearchContract(temuSearchProducts, '/api/temu/search')
            expect(result[0].source).toBe('temu')
        })

        it('handles search without vehicle context correctly', async () => {
            const mockResponse = [
                {
                    title: 'Generic Part',
                    priceValue: 29.99,
                    currency: 'USD',
                    image: null,
                    link: 'https://example.com/generic',
                    source: 'amazon',
                    priceDisplay: '$29.99',
                    sellerName: 'Generic Seller',
                    sellerRating: 4.0,
                    condition: 'new',
                    shippingCost: null,
                    deliveryEstimate: null,
                    isMatch: null, // No vetting without vehicle context
                    confidence: null,
                    matchedOEM: null
                }
            ]

            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockResponse
            })

            const result = await amazonSearchProducts('generic part')

            // Validate that vetting fields are null when no vehicle context
            expect(result[0].isMatch).toBeNull()
            expect(result[0].confidence).toBeNull()
            expect(result[0].matchedOEM).toBeNull()
        })
    })

    describe('Health Check API Contract', () => {
        it('validates health endpoint format', async () => {
            const mockResponse = {
                ok: true,
                services: {
                    amazon: 'enabled',
                    ebay: 'enabled',
                    temu: 'disabled'
                },
                timestamp: '2025-09-19T12:00:00.000Z'
            }

            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockResponse
            })

            const response = await fetch('/health')
            const result = await response.json()

            expect(mockFetch).toHaveBeenCalledWith('/health')
            expect(result).toEqual(mockResponse)
        })
    })

    describe('Error Handling Contracts', () => {
        it('handles validation errors consistently across endpoints', async () => {
            const mockErrorResponse = {
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Invalid request parameters',
                    details: {
                        errors: [
                            {
                                field: 'manufacturer',
                                message: 'Required',
                                received: 'undefined'
                            }
                        ]
                    },
                    timestamp: '2025-09-19T12:00:00.000Z'
                }
            }

            mockFetch.mockResolvedValueOnce({
                ok: false,
                status: 400,
                json: async () => mockErrorResponse
            })

            const vehicle = {
                model: 'Sportage',
                year: '2017'
                // Missing manufacturer
            }

            await expect(extractOEM(vehicle, 'test')).rejects.toThrow()
        })

        it('handles service unavailable errors correctly', async () => {
            const mockErrorResponse = {
                error: {
                    code: 'UPSTREAM_ERROR',
                    message: 'Amazon API request failed',
                    timestamp: '2025-09-19T12:00:00.000Z'
                }
            }

            mockFetch.mockResolvedValueOnce({
                ok: false,
                status: 503,
                json: async () => mockErrorResponse
            })

            await expect(amazonSearchProducts('test part')).rejects.toThrow('Backend Amazon search error: 503 Service Unavailable')
        })

        it('handles rate limiting errors correctly', async () => {
            const mockErrorResponse = {
                error: {
                    code: 'UPSTREAM_RATE_LIMITED',
                    message: 'API rate limit exceeded',
                    timestamp: '2025-09-19T12:00:00.000Z'
                }
            }

            mockFetch.mockResolvedValueOnce({
                ok: false,
                status: 429,
                json: async () => mockErrorResponse
            })

            await expect(ebaySearchProducts('test part')).rejects.toThrow('Backend eBay search error: 429 Too Many Requests')
        })
    })

    describe('Data Privacy Compliance', () => {
        it('ensures VIN is never exposed in API responses', async () => {
            const mockResponse = {
                partNumber: '28231-2F000',
                cleanSearch: 'Kia Sportage 2017 turbo core OEM 28231-2F000',
                translated: 'טורבו קוֹר — turbo core',
                confidence: 0.93
            }

            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockResponse
            })

            const vehicle = {
                model: 'Sportage',
                year: '2017',
                manufacturer: 'Kia',
                vin: 'KNAFX4A61F5123456' // VIN provided in request
            }

            const result = await extractOEM(vehicle, 'turbo core')

            // Validate VIN is NOT present in response
            expect(result).not.toHaveProperty('vin')
            expect(JSON.stringify(result)).not.toContain('KNAFX4A61F5123456')
        })

        it('validates that search results do not contain sensitive data', async () => {
            const mockResponse = [
                {
                    title: 'Kia Sportage Turbo Core',
                    priceValue: 245.99,
                    currency: 'USD',
                    image: 'https://example.com/image.jpg',
                    link: 'https://example.com/product',
                    source: 'amazon',
                    priceDisplay: '$245.99',
                    sellerName: 'Kia OEM Parts',
                    sellerRating: 4.8,
                    condition: 'new',
                    shippingCost: 12.50,
                    deliveryEstimate: '2-3 business days',
                    isMatch: true,
                    confidence: 0.95,
                    matchedOEM: '28231-2F000'
                }
            ]

            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockResponse
            })

            const result = await amazonSearchProducts('test part', {
                vin: 'KNAFX4A61F5123456',
                make: 'Kia',
                model: 'Sportage'
            })

            // Validate no sensitive data in response
            const responseString = JSON.stringify(result)
            expect(responseString).not.toContain('KNAFX4A61F5123456')
            expect(responseString).not.toContain('license_number')
            expect(responseString).not.toContain('chassis_number')
        })
    })

    describe('Feature Flag Integration', () => {
        it('handles disabled OpenAI vetting correctly', async () => {
            // Mock response when OPENAI_VETTING_ENABLED=false
            const mockResponse = [
                {
                    title: 'Test Part',
                    priceValue: 99.99,
                    currency: 'USD',
                    image: 'https://example.com/image.jpg',
                    link: 'https://example.com/product',
                    source: 'amazon',
                    priceDisplay: '$99.99',
                    sellerName: 'Test Seller',
                    sellerRating: 4.5,
                    condition: 'new',
                    shippingCost: 9.99,
                    deliveryEstimate: '2-3 business days',
                    isMatch: null, // Vetting disabled
                    confidence: null,
                    matchedOEM: null
                }
            ]

            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockResponse
            })

            const result = await amazonSearchProducts('test part', {
                make: 'Kia',
                model: 'Sportage'
            })

            // When vetting is disabled, these should be null
            expect(result[0].isMatch).toBeNull()
            expect(result[0].confidence).toBeNull()
            expect(result[0].matchedOEM).toBeNull()
        })

        it('handles disabled OpenAI service correctly', async () => {
            // Mock response when OPENAI_ENABLED=false
            const mockResponse = {
                partNumber: null,
                cleanSearch: 'fallback search term',
                confidence: 0.00
            }

            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockResponse
            })

            const vehicle = {
                model: 'Sportage',
                year: '2017',
                manufacturer: 'Kia'
            }

            const result = await extractOEM(vehicle, 'turbo core')

            expect(result.partNumber).toBeNull()
            expect(result.confidence).toBe(0.00)
        })
    })
})
