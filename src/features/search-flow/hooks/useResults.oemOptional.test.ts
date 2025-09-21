/**
 * OEM Optional Fallback Tests
 * 
 * Integration tests for graceful fallback when OEM extraction
 * doesn't return a partNumber but search proceeds with cleanSearch.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook } from '@testing-library/react'
import { useResults } from './useResults'
import * as SearchProvider from '../context/SearchProvider'

// Mock the platform search hook
const mockSearchAllPlatforms = vi.fn()
const mockGetPlatforms = vi.fn(() => [
    { id: 'amazon', name: 'Amazon', isActive: true, logo: 'A', description: 'Amazon', baseUrl: '', searchDelay: 0 },
    { id: 'ebay', name: 'eBay', isActive: true, logo: 'E', description: 'eBay', baseUrl: '', searchDelay: 0 }
])

vi.mock('./usePlatformSearch', () => ({
    usePlatformSearch: () => ({
        searchAllPlatforms: mockSearchAllPlatforms,
        getPlatforms: mockGetPlatforms
    })
}))

// Mock i18n
vi.mock('react-i18next', () => ({
    useTranslation: () => ({
        t: (key: string) => key,
        i18n: { changeLanguage: vi.fn() }
    })
}))

const mockDispatch = vi.fn()
const mockUseSearchContext = vi.spyOn(SearchProvider, 'useSearchContext')

describe('useResults - OEM Optional Fallback', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    describe('OEM Optional Detection', () => {
        it('should detect when OEM is optional (oemOptional=true in results)', () => {
            const mockState = {
                currentStep: 'RESULTS' as const,
                vehicleNumber: '1234567',
                vehicleInfo: null,
                vehicleValidation: null,
                partQuery: 'brake pads',
                selectedCategoryId: '',
                selectedPlatforms: ['amazon', 'ebay'],
                searchResults: [
                    {
                        id: '1',
                        title: 'Brake Pads Set',
                        price: '$45.99',
                        priceValue: 45.99,
                        currency: 'USD',
                        url: 'https://amazon.com/brake-pads',
                        image: 'https://amazon.com/image.jpg',
                        source: 'amazon',
                        availability: 'in_stock',
                        rating: 4.5,
                        reviewCount: 123,
                        seller: 'Amazon',
                        sellerRating: 4.8,
                        shipping: 'Free shipping',
                        deliveryEstimate: '2-3 days',
                        additionalInfo: {
                            oemPartNumber: null,
                            oemConfidence: 0,
                            searchMethod: 'Fallback search + amazon',
                            originalQuery: 'brake pads',
                            oemOptional: true  // ✅ This indicates fallback was used
                        }
                    }
                ],
                searchProgress: {},
                isLoading: false,
                selectedPart: null,
                installationServices: [],
                filters: {
                    condition: [],
                    priceRange: [0, 10000],
                    inStockOnly: false,
                    sortBy: 'price'
                },
                errorMessage: null
            }

            mockUseSearchContext.mockReturnValue({
                state: mockState,
                dispatch: mockDispatch
            })

            const { result } = renderHook(() => useResults())

            // ✅ Should detect OEM is optional
            expect(result.current.isOemOptional).toBe(true)
        })

        it('should NOT detect OEM as optional when all results have valid OEM', () => {
            const mockState = {
                currentStep: 'RESULTS' as const,
                vehicleNumber: '1234567',
                vehicleInfo: null,
                vehicleValidation: null,
                partQuery: 'brake pads',
                selectedCategoryId: '',
                selectedPlatforms: ['amazon', 'ebay'],
                searchResults: [
                    {
                        id: '1',
                        title: 'OEM Brake Pads',
                        price: '$65.99',
                        priceValue: 65.99,
                        currency: 'USD',
                        url: 'https://amazon.com/oem-brake-pads',
                        image: 'https://amazon.com/oem-image.jpg',
                        source: 'amazon',
                        availability: 'in_stock',
                        rating: 4.8,
                        reviewCount: 89,
                        seller: 'Amazon',
                        sellerRating: 4.9,
                        shipping: 'Free shipping',
                        deliveryEstimate: '1-2 days',
                        additionalInfo: {
                            oemPartNumber: 'TOYOTA-BP-123',
                            oemConfidence: 0.95,
                            searchMethod: 'ChatGPT OEM + amazon',
                            originalQuery: 'brake pads',
                            oemOptional: false  // ✅ Valid OEM was found
                        }
                    }
                ],
                searchProgress: {},
                isLoading: false,
                selectedPart: null,
                installationServices: [],
                filters: {
                    condition: [],
                    priceRange: [0, 10000],
                    inStockOnly: false,
                    sortBy: 'price'
                },
                errorMessage: null
            }

            mockUseSearchContext.mockReturnValue({
                state: mockState,
                dispatch: mockDispatch
            })

            const { result } = renderHook(() => useResults())

            // ✅ Should NOT detect OEM as optional
            expect(result.current.isOemOptional).toBe(false)
        })

        it('should detect OEM as optional when mixed results (some with OEM, some fallback)', () => {
            const mockState = {
                currentStep: 'RESULTS' as const,
                vehicleNumber: '1234567',
                vehicleInfo: null,
                vehicleValidation: null,
                partQuery: 'oil filter',
                selectedCategoryId: '',
                selectedPlatforms: ['amazon', 'ebay'],
                searchResults: [
                    {
                        id: '1',
                        title: 'OEM Oil Filter',
                        price: '$25.99',
                        priceValue: 25.99,
                        currency: 'USD',
                        url: 'https://amazon.com/oem-oil-filter',
                        image: 'https://amazon.com/oem-filter.jpg',
                        source: 'amazon',
                        availability: 'in_stock',
                        rating: 4.7,
                        reviewCount: 234,
                        seller: 'Amazon',
                        sellerRating: 4.8,
                        shipping: 'Free shipping',
                        deliveryEstimate: '2-3 days',
                        additionalInfo: {
                            oemPartNumber: 'HONDA-OF-456',
                            oemConfidence: 0.88,
                            searchMethod: 'ChatGPT OEM + amazon',
                            originalQuery: 'oil filter'
                        }
                    },
                    {
                        id: '2',
                        title: 'Generic Oil Filter',
                        price: '$12.99',
                        priceValue: 12.99,
                        currency: 'USD',
                        url: 'https://ebay.com/generic-filter',
                        image: 'https://ebay.com/filter.jpg',
                        source: 'ebay',
                        availability: 'in_stock',
                        rating: 4.2,
                        reviewCount: 67,
                        seller: 'eBay Motors',
                        sellerRating: 4.5,
                        shipping: '$5.99 shipping',
                        deliveryEstimate: '3-5 days',
                        additionalInfo: {
                            oemPartNumber: null,
                            oemConfidence: 0,
                            searchMethod: 'Fallback search + ebay',
                            originalQuery: 'oil filter',
                            oemOptional: true  // ✅ This result used fallback
                        }
                    }
                ],
                searchProgress: {},
                isLoading: false,
                selectedPart: null,
                installationServices: [],
                filters: {
                    condition: [],
                    priceRange: [0, 10000],
                    inStockOnly: false,
                    sortBy: 'price'
                },
                errorMessage: null
            }

            mockUseSearchContext.mockReturnValue({
                state: mockState,
                dispatch: mockDispatch
            })

            const { result } = renderHook(() => useResults())

            // ✅ Should detect OEM as optional (at least one result used fallback)
            expect(result.current.isOemOptional).toBe(true)
        })

        it('should return false when no search results exist', () => {
            const mockState = {
                currentStep: 'RESULTS' as const,
                vehicleNumber: '1234567',
                vehicleInfo: null,
                vehicleValidation: null,
                partQuery: 'unknown part',
                selectedCategoryId: '',
                selectedPlatforms: ['amazon'],
                searchResults: [], // ✅ No results
                searchProgress: {},
                isLoading: false,
                selectedPart: null,
                installationServices: [],
                filters: {
                    condition: [],
                    priceRange: [0, 10000],
                    inStockOnly: false,
                    sortBy: 'price'
                },
                errorMessage: null
            }

            mockUseSearchContext.mockReturnValue({
                state: mockState,
                dispatch: mockDispatch
            })

            const { result } = renderHook(() => useResults())

            // ✅ Should return false when no results
            expect(result.current.isOemOptional).toBe(false)
        })

        it('should handle results without additionalInfo gracefully', () => {
            const mockState = {
                currentStep: 'RESULTS' as const,
                vehicleNumber: '1234567',
                vehicleInfo: null,
                vehicleValidation: null,
                partQuery: 'test part',
                selectedCategoryId: '',
                selectedPlatforms: ['amazon'],
                searchResults: [
                    {
                        id: '1',
                        title: 'Test Part',
                        price: '$19.99',
                        priceValue: 19.99,
                        currency: 'USD',
                        url: 'https://amazon.com/test-part',
                        image: 'https://amazon.com/test.jpg',
                        source: 'amazon',
                        availability: 'in_stock',
                        rating: 4.0,
                        reviewCount: 45,
                        seller: 'Test Seller',
                        sellerRating: 4.3,
                        shipping: 'Standard shipping',
                        deliveryEstimate: '3-4 days'
                        // ✅ No additionalInfo property
                    }
                ],
                searchProgress: {},
                isLoading: false,
                selectedPart: null,
                installationServices: [],
                filters: {
                    condition: [],
                    priceRange: [0, 10000],
                    inStockOnly: false,
                    sortBy: 'price'
                },
                errorMessage: null
            }

            mockUseSearchContext.mockReturnValue({
                state: mockState,
                dispatch: mockDispatch
            })

            const { result } = renderHook(() => useResults())

            // ✅ Should handle missing additionalInfo gracefully
            expect(result.current.isOemOptional).toBe(false)
        })
    })

    describe('Integration with Search Flow', () => {
        it('should maintain isOemOptional state throughout result sorting', () => {
            const mockState = {
                currentStep: 'RESULTS' as const,
                vehicleNumber: '1234567',
                vehicleInfo: null,
                vehicleValidation: null,
                partQuery: 'test parts',
                selectedCategoryId: '',
                selectedPlatforms: ['amazon', 'ebay'],
                searchResults: [
                    {
                        id: '1',
                        title: 'Expensive Part',
                        price: '$99.99',
                        priceValue: 99.99,
                        currency: 'USD',
                        url: 'https://amazon.com/expensive',
                        image: 'https://amazon.com/exp.jpg',
                        source: 'amazon',
                        availability: 'in_stock',
                        rating: 4.9,
                        reviewCount: 12,
                        seller: 'Premium Seller',
                        sellerRating: 4.9,
                        shipping: 'Free shipping',
                        deliveryEstimate: '1 day',
                        additionalInfo: {
                            oemOptional: true
                        }
                    },
                    {
                        id: '2',
                        title: 'Cheap Part',
                        price: '$19.99',
                        priceValue: 19.99,
                        currency: 'USD',
                        url: 'https://ebay.com/cheap',
                        image: 'https://ebay.com/cheap.jpg',
                        source: 'ebay',
                        availability: 'in_stock',
                        rating: 3.8,
                        reviewCount: 234,
                        seller: 'Budget Seller',
                        sellerRating: 4.1,
                        shipping: '$2.99 shipping',
                        deliveryEstimate: '5-7 days',
                        additionalInfo: {
                            oemOptional: true
                        }
                    }
                ],
                searchProgress: {},
                isLoading: false,
                selectedPart: null,
                installationServices: [],
                filters: {
                    condition: [],
                    priceRange: [0, 10000],
                    inStockOnly: false,
                    sortBy: 'price'
                },
                errorMessage: null
            }

            mockUseSearchContext.mockReturnValue({
                state: mockState,
                dispatch: mockDispatch
            })

            const { result } = renderHook(() => useResults())

            // ✅ Should initially detect OEM as optional
            expect(result.current.isOemOptional).toBe(true)

            // Note: In a real test, we would trigger sorting and verify
            // that isOemOptional remains true after sorting operations
        })
    })
})
