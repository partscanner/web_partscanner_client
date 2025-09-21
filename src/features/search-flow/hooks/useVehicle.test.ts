/**
 * useVehicle Hook Tests
 * 
 * Tests the useVehicle hook including validation, data fetching,
 * error handling, and integration with SearchContext.
 */

import React from 'react'
import { renderHook, act } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useVehicle } from './useVehicle'
import { GovServiceError } from '../../../services/gov/service'
import { VehicleDTO } from '../../../services/gov/types'

// Mock the i18n
const mockT = (key: string, params?: any) => {
    const translations: Record<string, string> = {
        'vehicle.input.validNumber': 'Valid vehicle number ✓',
        'vehicle.input.invalidNumber': 'Invalid vehicle number (should be 7-8 digits)',
        'vehicle.error.notFound': 'Vehicle not found for the entered license number. Please check the number and try again.',
        'vehicle.error.server': 'Internal server error. Please try again later.',
        'vehicle.error.validation': 'Invalid vehicle number. Enter a 7-8 digit number.',
        'vehicle.error.network': 'Network error. Please check your internet connection and try again.'
    }
    return translations[key] || key
}

vi.mock('react-i18next', () => ({
    useTranslation: () => ({
        t: mockT,
    }),
}))

// Mock the GovService
const mockValidateIsraeliLicenseNumber = vi.fn()
const mockGetVehicleByLicense = vi.fn()
const mockFormatLicenseNumber = vi.fn()

vi.mock('../../../services/gov/service', () => ({
    GovService: {
        validateIsraeliLicenseNumber: mockValidateIsraeliLicenseNumber,
        getVehicleByLicense: mockGetVehicleByLicense,
        formatLicenseNumber: mockFormatLicenseNumber,
    },
    GovServiceError: class MockGovServiceError extends Error {
        constructor(message: string, public type: string) {
            super(message)
            this.name = 'GovServiceError'
        }
    }
}))

// Mock the SearchProvider
const mockDispatch = vi.fn()
const mockSearchState = {
    currentStep: 'VEHICLE_INPUT',
    vehicleNumber: '',
    vehicleInfo: null,
    vehicleValidation: null,
    partQuery: '',
    selectedCategoryId: '',
    selectedPlatforms: [],
    searchResults: [],
    searchProgress: {},
    isLoading: false,
    selectedPart: null,
    installationServices: [],
    filters: {
        condition: [],
        priceRange: [0, 10000] as [number, number],
        inStockOnly: false,
        sortBy: 'price' as const
    },
    errorMessage: null,
}

vi.mock('../context/SearchProvider', () => ({
    useSearchContext: () => ({
        state: mockSearchState,
        dispatch: mockDispatch,
    }),
}))

describe('useVehicle Hook', () => {
    beforeEach(() => {
        vi.clearAllMocks()
        // Reset format function mock to return a simple passthrough
        mockFormatLicenseNumber.mockImplementation((input: string) => input)
    })

    const mockVehicleDTO: VehicleDTO = {
        licenseNumber: '123-45-67',
        manufacturer: 'TOYOTA',
        model: 'COROLLA',
        year: 2020,
        color: 'WHITE',
        vin: 'JTDBU4EE8B9123456',
        engine: '2ZR-FE'
    }

    describe('validate function', () => {
        it('dispatches valid state for valid license number', () => {
            mockValidateIsraeliLicenseNumber.mockReturnValueOnce(true)

            const { result } = renderHook(() => useVehicle())

            act(() => {
                result.current.validate('1234567')
            })

            expect(mockValidateIsraeliLicenseNumber).toHaveBeenCalledWith('1234567')
            expect(mockDispatch).toHaveBeenCalledWith({
                type: 'SET_VEHICLE_VALIDATION',
                value: {
                    isValid: true,
                    message: 'Valid vehicle number ✓'
                }
            })
        })

        it('dispatches invalid state for invalid license number', () => {
            mockValidateIsraeliLicenseNumber.mockReturnValueOnce(false)

            const { result } = renderHook(() => useVehicle())

            act(() => {
                result.current.validate('invalid')
            })

            expect(mockValidateIsraeliLicenseNumber).toHaveBeenCalledWith('invalid')
            expect(mockDispatch).toHaveBeenCalledWith({
                type: 'SET_VEHICLE_VALIDATION',
                value: {
                    isValid: false,
                    message: 'Invalid vehicle number (should be 7-8 digits)'
                }
            })
        })

        it('uses i18n translations for validation messages', () => {
            const { result } = renderHook(() => useVehicle())

            // Test valid message
            mockValidateIsraeliLicenseNumber.mockReturnValueOnce(true)
            act(() => {
                result.current.validate('1234567')
            })

            expect(mockDispatch).toHaveBeenLastCalledWith({
                type: 'SET_VEHICLE_VALIDATION',
                value: {
                    isValid: true,
                    message: 'Valid vehicle number ✓' // From i18n mock
                }
            })

            // Test invalid message
            mockValidateIsraeliLicenseNumber.mockReturnValueOnce(false)
            act(() => {
                result.current.validate('invalid')
            })

            expect(mockDispatch).toHaveBeenLastCalledWith({
                type: 'SET_VEHICLE_VALIDATION',
                value: {
                    isValid: false,
                    message: 'Invalid vehicle number (should be 7-8 digits)' // From i18n mock
                }
            })
        })
    })

    describe('fetchInfo function', () => {
        describe('successful scenarios', () => {
            it('successfully fetches vehicle data and transitions to next step', async () => {
                mockGetVehicleByLicense.mockResolvedValueOnce(mockVehicleDTO)

                const { result } = renderHook(() => useVehicle())

                await act(async () => {
                    await result.current.fetchInfo('1234567')
                })

                expect(mockGetVehicleByLicense).toHaveBeenCalledWith('1234567')

                // Should set loading state
                expect(mockDispatch).toHaveBeenCalledWith({ type: 'SET_LOADING', value: true })

                // Should set vehicle info
                expect(mockDispatch).toHaveBeenCalledWith({
                    type: 'SET_VEHICLE_INFO',
                    info: mockVehicleDTO
                })

                // Should transition to next step
                expect(mockDispatch).toHaveBeenCalledWith({
                    type: 'SET_STEP',
                    step: 'PART_SELECTION'
                })

                // Should clear loading state
                expect(mockDispatch).toHaveBeenCalledWith({ type: 'SET_LOADING', value: false })
            })

            it('handles trimmed license numbers', async () => {
                mockGetVehicleByLicense.mockResolvedValueOnce(mockVehicleDTO)

                const { result } = renderHook(() => useVehicle())

                await act(async () => {
                    await result.current.fetchInfo('  1234567  ')
                })

                expect(mockGetVehicleByLicense).toHaveBeenCalledWith('1234567')
            })
        })

        describe('error scenarios', () => {
            it('handles VEHICLE_NOT_FOUND error with i18n message', async () => {
                const serviceError = new GovServiceError('Vehicle not found', 'VEHICLE_NOT_FOUND')
                mockGetVehicleByLicense.mockRejectedValueOnce(serviceError)

                const { result } = renderHook(() => useVehicle())

                await act(async () => {
                    await result.current.fetchInfo('1234567')
                })

                expect(mockDispatch).toHaveBeenCalledWith({ type: 'SET_LOADING', value: true })
                expect(mockDispatch).toHaveBeenCalledWith({
                    type: 'SET_ERROR',
                    message: 'Vehicle not found for the entered license number. Please check the number and try again.'
                })
                expect(mockDispatch).toHaveBeenCalledWith({ type: 'SET_LOADING', value: false })
            })

            it('handles VALIDATION_ERROR with i18n message', async () => {
                const serviceError = new GovServiceError('Invalid format', 'VALIDATION_ERROR')
                mockGetVehicleByLicense.mockRejectedValueOnce(serviceError)

                const { result } = renderHook(() => useVehicle())

                await act(async () => {
                    await result.current.fetchInfo('invalid')
                })

                expect(mockDispatch).toHaveBeenCalledWith({
                    type: 'SET_ERROR',
                    message: 'Invalid vehicle number. Enter a 7-8 digit number.'
                })
            })

            it('handles SERVER_ERROR with i18n message', async () => {
                const serviceError = new GovServiceError('Internal server error', 'SERVER_ERROR')
                mockGetVehicleByLicense.mockRejectedValueOnce(serviceError)

                const { result } = renderHook(() => useVehicle())

                await act(async () => {
                    await result.current.fetchInfo('1234567')
                })

                expect(mockDispatch).toHaveBeenCalledWith({
                    type: 'SET_ERROR',
                    message: 'Internal server error. Please try again later.'
                })
            })

            it('handles NETWORK_ERROR with i18n message', async () => {
                const serviceError = new GovServiceError('Network error', 'NETWORK_ERROR')
                mockGetVehicleByLicense.mockRejectedValueOnce(serviceError)

                const { result } = renderHook(() => useVehicle())

                await act(async () => {
                    await result.current.fetchInfo('1234567')
                })

                expect(mockDispatch).toHaveBeenCalledWith({
                    type: 'SET_ERROR',
                    message: 'Network error. Please check your internet connection and try again.'
                })
            })

            it('handles unknown GovServiceError types with fallback message', async () => {
                const serviceError = new GovServiceError('Unknown error', 'UNKNOWN_TYPE' as any)
                mockGetVehicleByLicense.mockRejectedValueOnce(serviceError)

                const { result } = renderHook(() => useVehicle())

                await act(async () => {
                    await result.current.fetchInfo('1234567')
                })

                expect(mockDispatch).toHaveBeenCalledWith({
                    type: 'SET_ERROR',
                    message: 'Internal server error. Please try again later.' // Fallback
                })
            })

            it('handles unexpected errors with fallback message', async () => {
                const unexpectedError = new Error('Unexpected error')
                mockGetVehicleByLicense.mockRejectedValueOnce(unexpectedError)

                const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => { })

                const { result } = renderHook(() => useVehicle())

                await act(async () => {
                    await result.current.fetchInfo('1234567')
                })

                expect(consoleSpy).toHaveBeenCalledWith('Error fetching vehicle info:', unexpectedError)
                expect(mockDispatch).toHaveBeenCalledWith({
                    type: 'SET_ERROR',
                    message: 'Internal server error. Please try again later.' // Fallback
                })

                consoleSpy.mockRestore()
            })

            it('always clears loading state even on error', async () => {
                const serviceError = new GovServiceError('Server error', 'SERVER_ERROR')
                mockGetVehicleByLicense.mockRejectedValueOnce(serviceError)

                const { result } = renderHook(() => useVehicle())

                await act(async () => {
                    await result.current.fetchInfo('1234567')
                })

                // Should have called SET_LOADING with both true and false
                expect(mockDispatch).toHaveBeenCalledWith({ type: 'SET_LOADING', value: true })
                expect(mockDispatch).toHaveBeenCalledWith({ type: 'SET_LOADING', value: false })
            })
        })
    })

    describe('hook return values', () => {
        it('returns all expected functions and state', () => {
            const { result } = renderHook(() => useVehicle())

            expect(result.current).toEqual({
                state: mockSearchState,
                dispatch: mockDispatch,
                validate: expect.any(Function),
                fetchInfo: expect.any(Function),
                format: mockFormatLicenseNumber,
            })
        })

        it('provides access to SearchContext state', () => {
            const { result } = renderHook(() => useVehicle())

            expect(result.current.state).toBe(mockSearchState)
            expect(result.current.dispatch).toBe(mockDispatch)
        })

        it('provides the format function from GovService', () => {
            const { result } = renderHook(() => useVehicle())

            expect(result.current.format).toBe(mockFormatLicenseNumber)
        })
    })

    describe('integration scenarios', () => {
        it('handles complete successful flow', async () => {
            mockValidateIsraeliLicenseNumber.mockReturnValueOnce(true)
            mockGetVehicleByLicense.mockResolvedValueOnce(mockVehicleDTO)

            const { result } = renderHook(() => useVehicle())

            // First validate
            act(() => {
                result.current.validate('1234567')
            })

            expect(mockDispatch).toHaveBeenCalledWith({
                type: 'SET_VEHICLE_VALIDATION',
                value: { isValid: true, message: 'Valid vehicle number ✓' }
            })

            // Then fetch info
            await act(async () => {
                await result.current.fetchInfo('1234567')
            })

            // Should complete the flow successfully
            expect(mockDispatch).toHaveBeenCalledWith({
                type: 'SET_VEHICLE_INFO',
                info: mockVehicleDTO
            })
            expect(mockDispatch).toHaveBeenCalledWith({
                type: 'SET_STEP',
                step: 'PART_SELECTION'
            })
        })

        it('handles validation failure followed by error on fetch', async () => {
            // First, validation fails
            mockValidateIsraeliLicenseNumber.mockReturnValueOnce(false)

            const { result } = renderHook(() => useVehicle())

            act(() => {
                result.current.validate('invalid')
            })

            expect(mockDispatch).toHaveBeenCalledWith({
                type: 'SET_VEHICLE_VALIDATION',
                value: { isValid: false, message: 'Invalid vehicle number (should be 7-8 digits)' }
            })

            // Then, if they still try to fetch, it should fail
            const serviceError = new GovServiceError('Invalid format', 'VALIDATION_ERROR')
            mockGetVehicleByLicense.mockRejectedValueOnce(serviceError)

            await act(async () => {
                await result.current.fetchInfo('invalid')
            })

            expect(mockDispatch).toHaveBeenCalledWith({
                type: 'SET_ERROR',
                message: 'Invalid vehicle number. Enter a 7-8 digit number.'
            })
        })
    })
})