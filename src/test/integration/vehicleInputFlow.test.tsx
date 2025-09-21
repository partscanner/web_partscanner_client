/**
 * VehicleInput Flow Integration Tests
 * 
 * Tests the complete VehicleInput flow from UI interaction through
 * service layer to SearchContext state updates.
 */

import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import VehicleInput from '../../features/search-flow/steps/VehicleInput'
import { VehicleDTO } from '../../services/gov/types'
import { GovServiceError } from '../../services/gov/service'

// Mock the i18n
const mockT = (key: string) => {
    const translations: Record<string, string> = {
        'vehicle.input.title': "What's your vehicle number?",
        'vehicle.input.subtitle': 'Enter your vehicle number to get parts specifically tailored for it',
        'vehicle.input.governmentNotice': "Connected to Israel's government vehicle registry",
        'vehicle.input.placeholder': 'Enter vehicle number (e.g.: 123-45-678)',
        'vehicle.input.continueButton': 'Continue to part selection',
        'vehicle.input.searching': 'Searching vehicle details...',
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

// Mock lucide-react icons
vi.mock('lucide-react', () => ({
    ArrowRight: () => <div data-testid="arrow-right-icon">→</div>,
    CheckCircle: () => <div data-testid="check-circle-icon">✓</div>,
    Loader2: () => <div data-testid="loader-icon">⟳</div>,
    Car: () => <div data-testid="car-icon">🚗</div>,
    AlertCircle: () => <div data-testid="alert-circle-icon">⚠</div>,
}))

// Mock the GovService
const mockValidateIsraeliLicenseNumber = vi.fn()
const mockGetVehicleByLicense = vi.fn()
const mockFormatLicenseNumber = vi.fn((input: string) => input)

vi.mock('../../services/gov/service', () => ({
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

vi.mock('../../features/search-flow/context/SearchProvider', () => ({
    useSearchContext: () => ({
        state: mockSearchState,
        dispatch: mockDispatch,
    }),
}))

describe('VehicleInput Flow Integration Tests', () => {
    const user = userEvent.setup()

    beforeEach(() => {
        vi.clearAllMocks()
        // Reset mutable state
        Object.assign(mockSearchState, {
            vehicleNumber: '',
            vehicleValidation: null,
            isLoading: false,
            vehicleInfo: null,
            errorMessage: null
        })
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

    describe('UI Rendering', () => {
        it('renders all UI elements correctly', () => {
            render(<VehicleInput />)

            expect(screen.getByText("What's your vehicle number?")).toBeInTheDocument()
            expect(screen.getByText('Enter your vehicle number to get parts specifically tailored for it')).toBeInTheDocument()
            expect(screen.getByText("Connected to Israel's government vehicle registry")).toBeInTheDocument()
            expect(screen.getByPlaceholderText('Enter vehicle number (e.g.: 123-45-678)')).toBeInTheDocument()
            expect(screen.getByText('Continue to part selection')).toBeInTheDocument()
        })

        it('renders continue button as disabled initially', () => {
            render(<VehicleInput />)

            const continueButton = screen.getByRole('button', { name: /continue to part selection/i })
            expect(continueButton).toBeDisabled()
        })

        it('displays loading state when isLoading is true', () => {
            mockSearchState.isLoading = true
            render(<VehicleInput />)

            expect(screen.getByTestId('loader-icon')).toBeInTheDocument()
            expect(screen.getByText('Searching vehicle details...')).toBeInTheDocument()
        })
    })

    describe('User Input and Validation', () => {
        it('updates vehicle number in context when user types', async () => {
            render(<VehicleInput />)
            const input = screen.getByPlaceholderText('Enter vehicle number (e.g.: 123-45-678)')

            await user.type(input, '1234567')

            expect(mockDispatch).toHaveBeenCalledWith({
                type: 'SET_VEHICLE_NUMBER',
                value: '1234567'
            })
        })

        it('triggers validation when user types valid license number', async () => {
            mockValidateIsraeliLicenseNumber.mockReturnValue(true)
            render(<VehicleInput />)
            const input = screen.getByPlaceholderText('Enter vehicle number (e.g.: 123-45-678)')

            await user.type(input, '1234567')

            expect(mockValidateIsraeliLicenseNumber).toHaveBeenCalledWith('1234567')
            expect(mockDispatch).toHaveBeenCalledWith({
                type: 'SET_VEHICLE_VALIDATION',
                value: {
                    isValid: true,
                    message: 'Valid vehicle number ✓'
                }
            })
        })

        it('triggers validation when user types invalid license number', async () => {
            mockValidateIsraeliLicenseNumber.mockReturnValue(false)
            render(<VehicleInput />)
            const input = screen.getByPlaceholderText('Enter vehicle number (e.g.: 123-45-678)')

            await user.type(input, 'invalid')

            expect(mockValidateIsraeliLicenseNumber).toHaveBeenCalledWith('invalid')
            expect(mockDispatch).toHaveBeenCalledWith({
                type: 'SET_VEHICLE_VALIDATION',
                value: {
                    isValid: false,
                    message: 'Invalid vehicle number (should be 7-8 digits)'
                }
            })
        })

        it('clears validation when user clears input', async () => {
            render(<VehicleInput />)
            const input = screen.getByPlaceholderText('Enter vehicle number (e.g.: 123-45-678)')

            // Type something, then clear
            await user.type(input, '1234567')
            await user.clear(input)

            expect(mockDispatch).toHaveBeenLastCalledWith({
                type: 'SET_VEHICLE_VALIDATION',
                value: null
            })
        })

        it('displays validation feedback in VehicleInputField', () => {
            mockSearchState.vehicleValidation = {
                isValid: true,
                message: 'Valid vehicle number ✓'
            }
            render(<VehicleInput />)

            expect(screen.getByText('Valid vehicle number ✓')).toBeInTheDocument()
            expect(screen.getByTestId('check-circle-icon')).toBeInTheDocument()
        })

        it('displays validation error in VehicleInputField', () => {
            mockSearchState.vehicleValidation = {
                isValid: false,
                message: 'Invalid vehicle number (should be 7-8 digits)'
            }
            render(<VehicleInput />)

            expect(screen.getByText('Invalid vehicle number (should be 7-8 digits)')).toBeInTheDocument()
            expect(screen.getByTestId('alert-circle-icon')).toBeInTheDocument()
        })
    })

    describe('Form Submission', () => {
        beforeEach(() => {
            mockSearchState.vehicleNumber = '1234567'
            mockSearchState.vehicleValidation = {
                isValid: true,
                message: 'Valid vehicle number ✓'
            }
        })

        it('enables continue button when validation passes', () => {
            render(<VehicleInput />)

            const continueButton = screen.getByRole('button', { name: /continue to part selection/i })
            expect(continueButton).not.toBeDisabled()
        })

        it('triggers fetchInfo when continue button is clicked', async () => {
            mockGetVehicleByLicense.mockResolvedValue(mockVehicleDTO)
            render(<VehicleInput />)

            const continueButton = screen.getByRole('button', { name: /continue to part selection/i })
            await user.click(continueButton)

            expect(mockGetVehicleByLicense).toHaveBeenCalledWith('1234567')
        })

        it('triggers fetchInfo when Enter key is pressed in input field', async () => {
            mockGetVehicleByLicense.mockResolvedValue(mockVehicleDTO)
            render(<VehicleInput />)

            const input = screen.getByPlaceholderText('Enter vehicle number (e.g.: 123-45-678)')
            await user.type(input, '{enter}')

            expect(mockGetVehicleByLicense).toHaveBeenCalledWith('1234567')
        })

        it('does not submit when validation is invalid', async () => {
            mockSearchState.vehicleValidation = {
                isValid: false,
                message: 'Invalid number'
            }
            render(<VehicleInput />)

            const continueButton = screen.getByRole('button', { name: /continue to part selection/i })
            expect(continueButton).toBeDisabled()

            // Try to click anyway (shouldn't do anything)
            fireEvent.click(continueButton)
            expect(mockGetVehicleByLicense).not.toHaveBeenCalled()
        })

        it('does not submit when vehicle number is empty', async () => {
            mockSearchState.vehicleNumber = ''
            mockSearchState.vehicleValidation = null
            render(<VehicleInput />)

            const continueButton = screen.getByRole('button', { name: /continue to part selection/i })
            expect(continueButton).toBeDisabled()

            fireEvent.click(continueButton)
            expect(mockGetVehicleByLicense).not.toHaveBeenCalled()
        })
    })

    describe('Successful Vehicle Fetch Flow', () => {
        beforeEach(() => {
            mockSearchState.vehicleNumber = '1234567'
            mockSearchState.vehicleValidation = {
                isValid: true,
                message: 'Valid vehicle number ✓'
            }
        })

        it('completes successful flow: validation → fetch → context update → step transition', async () => {
            mockGetVehicleByLicense.mockResolvedValue(mockVehicleDTO)
            render(<VehicleInput />)

            const continueButton = screen.getByRole('button', { name: /continue to part selection/i })

            await user.click(continueButton)

            // Should trigger loading state
            await waitFor(() => {
                expect(mockDispatch).toHaveBeenCalledWith({ type: 'SET_LOADING', value: true })
            })

            // Should fetch vehicle data
            expect(mockGetVehicleByLicense).toHaveBeenCalledWith('1234567')

            await waitFor(() => {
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
        })

        it('handles 7-digit license number correctly', async () => {
            mockSearchState.vehicleNumber = '1234567'
            const mockVehicle7Digit = { ...mockVehicleDTO, licenseNumber: '123-45-67' }
            mockGetVehicleByLicense.mockResolvedValue(mockVehicle7Digit)

            render(<VehicleInput />)

            const continueButton = screen.getByRole('button', { name: /continue to part selection/i })
            await user.click(continueButton)

            await waitFor(() => {
                expect(mockDispatch).toHaveBeenCalledWith({
                    type: 'SET_VEHICLE_INFO',
                    info: mockVehicle7Digit
                })
            })
        })

        it('handles 8-digit license number correctly', async () => {
            mockSearchState.vehicleNumber = '12345678'
            const mockVehicle8Digit = { ...mockVehicleDTO, licenseNumber: '123-45-678' }
            mockGetVehicleByLicense.mockResolvedValue(mockVehicle8Digit)

            render(<VehicleInput />)

            const continueButton = screen.getByRole('button', { name: /continue to part selection/i })
            await user.click(continueButton)

            await waitFor(() => {
                expect(mockDispatch).toHaveBeenCalledWith({
                    type: 'SET_VEHICLE_INFO',
                    info: mockVehicle8Digit
                })
            })
        })
    })

    describe('Error Handling Flow', () => {
        beforeEach(() => {
            mockSearchState.vehicleNumber = '1234567'
            mockSearchState.vehicleValidation = {
                isValid: true,
                message: 'Valid vehicle number ✓'
            }
        })

        it('handles 404 vehicle not found error with i18n message', async () => {
            const notFoundError = new GovServiceError('Vehicle not found', 'VEHICLE_NOT_FOUND')
            mockGetVehicleByLicense.mockRejectedValue(notFoundError)

            render(<VehicleInput />)

            const continueButton = screen.getByRole('button', { name: /continue to part selection/i })
            await user.click(continueButton)

            await waitFor(() => {
                expect(mockDispatch).toHaveBeenCalledWith({
                    type: 'SET_ERROR',
                    message: 'Vehicle not found for the entered license number. Please check the number and try again.'
                })

                // Should still clear loading state
                expect(mockDispatch).toHaveBeenCalledWith({ type: 'SET_LOADING', value: false })
            })
        })

        it('handles 500 server error with i18n message', async () => {
            const serverError = new GovServiceError('Internal server error', 'SERVER_ERROR')
            mockGetVehicleByLicense.mockRejectedValue(serverError)

            render(<VehicleInput />)

            const continueButton = screen.getByRole('button', { name: /continue to part selection/i })
            await user.click(continueButton)

            await waitFor(() => {
                expect(mockDispatch).toHaveBeenCalledWith({
                    type: 'SET_ERROR',
                    message: 'Internal server error. Please try again later.'
                })
            })
        })

        it('handles validation error with i18n message', async () => {
            const validationError = new GovServiceError('Invalid format', 'VALIDATION_ERROR')
            mockGetVehicleByLicense.mockRejectedValue(validationError)

            render(<VehicleInput />)

            const continueButton = screen.getByRole('button', { name: /continue to part selection/i })
            await user.click(continueButton)

            await waitFor(() => {
                expect(mockDispatch).toHaveBeenCalledWith({
                    type: 'SET_ERROR',
                    message: 'Invalid vehicle number. Enter a 7-8 digit number.'
                })
            })
        })

        it('handles network error with i18n message', async () => {
            const networkError = new GovServiceError('Network error', 'NETWORK_ERROR')
            mockGetVehicleByLicense.mockRejectedValue(networkError)

            render(<VehicleInput />)

            const continueButton = screen.getByRole('button', { name: /continue to part selection/i })
            await user.click(continueButton)

            await waitFor(() => {
                expect(mockDispatch).toHaveBeenCalledWith({
                    type: 'SET_ERROR',
                    message: 'Network error. Please check your internet connection and try again.'
                })
            })
        })

        it('handles unexpected errors with fallback message', async () => {
            const unexpectedError = new Error('Unexpected error')
            mockGetVehicleByLicense.mockRejectedValue(unexpectedError)

            const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => { })

            render(<VehicleInput />)

            const continueButton = screen.getByRole('button', { name: /continue to part selection/i })
            await user.click(continueButton)

            await waitFor(() => {
                expect(mockDispatch).toHaveBeenCalledWith({
                    type: 'SET_ERROR',
                    message: 'Internal server error. Please try again later.'
                })
            })

            consoleSpy.mockRestore()
        })
    })

    describe('Loading States', () => {
        beforeEach(() => {
            mockSearchState.vehicleNumber = '1234567'
            mockSearchState.vehicleValidation = {
                isValid: true,
                message: 'Valid vehicle number ✓'
            }
        })

        it('shows loading spinner and text during fetch', async () => {
            // Make the promise hang to test loading state
            let resolvePromise: (value: VehicleDTO) => void
            const hangingPromise = new Promise<VehicleDTO>((resolve) => {
                resolvePromise = resolve
            })
            mockGetVehicleByLicense.mockReturnValue(hangingPromise)

            render(<VehicleInput />)

            const continueButton = screen.getByRole('button', { name: /continue to part selection/i })
            await user.click(continueButton)

            // Should show loading state immediately
            await waitFor(() => {
                expect(mockDispatch).toHaveBeenCalledWith({ type: 'SET_LOADING', value: true })
            })

            // Resolve the promise to complete the test
            resolvePromise!(mockVehicleDTO)

            await waitFor(() => {
                expect(mockDispatch).toHaveBeenCalledWith({ type: 'SET_LOADING', value: false })
            })
        })

        it('disables button during loading', () => {
            mockSearchState.isLoading = true
            render(<VehicleInput />)

            const continueButton = screen.getByRole('button')
            expect(continueButton).toBeDisabled()
        })
    })
})
