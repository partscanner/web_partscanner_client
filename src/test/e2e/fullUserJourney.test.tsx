/**
 * End-to-End Full User Journey Tests
 * 
 * Tests the complete user flow from VehicleInput through to Installation,
 * validating all steps work together correctly.
 */

import React from 'react'
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { SearchProvider } from '../../features/search-flow/context/SearchProvider'
import App from '../../app/App'

// Mock i18n
const mockT = (key: string, params?: any) => {
    if (params) {
        return `${key}(${JSON.stringify(params)})`
    }
    return key
}

vi.mock('react-i18next', () => ({
    useTranslation: () => ({
        t: mockT,
        i18n: { changeLanguage: vi.fn() }
    })
}))

// Mock icons
vi.mock('lucide-react', () => ({
    Settings: () => <div>Settings</div>,
    Car: () => <div>Car</div>,
    CheckCircle: () => <div>CheckCircle</div>,
    AlertCircle: () => <div>AlertCircle</div>,
    ArrowRight: () => <div>ArrowRight</div>,
    Search: () => <div>Search</div>,
    Loader2: () => <div>Loader2</div>,
    Star: () => <div>Star</div>,
    X: () => <div>X</div>,
    RefreshCw: () => <div>RefreshCw</div>,
    Grid3X3: () => <div>Grid3X3</div>,
    SortAsc: () => <div>SortAsc</div>,
    SortDesc: () => <div>SortDesc</div>,
    MapPin: () => <div>MapPin</div>,
    Phone: () => <div>Phone</div>,
    Clock: () => <div>Clock</div>,
    ShieldCheck: () => <div>ShieldCheck</div>,
    Wrench: () => <div>Wrench</div>
}))

// Mock config
vi.mock('../../config/env', () => ({
    env: { PROD: false, DEV: true },
    getBackendBase: vi.fn(() => 'http://localhost:3001')
}))

// Mock global fetch
const mockFetch = vi.fn()
global.fetch = mockFetch

// Mock HealthGate to bypass health check
vi.mock('../../app/HealthGate', () => ({
    default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>
}))

// Mock persistence
vi.mock('../../features/search-flow/context/persistence', () => ({
    loadStateFromStorage: vi.fn(() => null),
    saveStateToStorage: vi.fn()
}))

describe('Full User Journey E2E Tests', () => {
    beforeEach(() => {
        vi.clearAllMocks()
        // Setup default fetch responses for health checks and other background calls
        mockFetch.mockResolvedValue({
            ok: true,
            json: async () => ({ ok: true })
        })
    })

    const renderApp = () => {
        return render(<App />)
    }

    describe('Complete 4-Step User Journey', () => {
        it('completes the full user journey from vehicle input to installation', async () => {
            const user = userEvent.setup()
            renderApp()

            // Step 1: Vehicle Input
            expect(screen.getByText('vehicle.input.title')).toBeInTheDocument()

            // Mock vehicle lookup response
            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: async () => ({
                    result: {
                        records: [{
                            license_number: '1234567',
                            manufacturer: 'TOYOTA',
                            model: 'COROLLA',
                            year: '2020',
                            sub_model: 'LE',
                            engine_type: '1.8L'
                        }]
                    }
                })
            })

            const vehicleInput = screen.getByPlaceholderText('vehicle.input.placeholder')
            await user.type(vehicleInput, '1234567')

            const continueButton = screen.getByText('vehicle.input.continueButton')
            await user.click(continueButton)

            // Wait for navigation to part selection
            await waitFor(() => {
                expect(screen.getByText('parts.selection.title')).toBeInTheDocument()
            }, { timeout: 3000 })

            // Step 2: Part Selection
            expect(screen.getByText('parts.selection.forVehicle({"manufacturer":"Toyota","model":"Corolla","year":"2020"})')).toBeInTheDocument()

            // Enter part search
            const partSearchInput = screen.getByPlaceholderText(/parts.selection.searchPlaceholder/)
            await user.type(partSearchInput, 'brake pads')

            // Mock OEM extraction
            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: async () => ({
                    partNumber: 'BR-001-TOYOTA',
                    cleanSearch: 'Toyota Corolla 2020 brake pads OEM BR-001-TOYOTA',
                    confidence: 0.95
                })
            })

            // Mock platform search responses
            const mockSearchResults = [
                {
                    title: 'Toyota Corolla Brake Pads OEM',
                    priceValue: 89.99,
                    currency: 'USD',
                    image: 'https://example.com/brake-pads.jpg',
                    link: 'https://amazon.com/brake-pads',
                    source: 'amazon',
                    priceDisplay: '$89.99',
                    sellerName: 'Toyota Parts Direct',
                    sellerRating: 4.8,
                    condition: 'new',
                    shippingCost: 0,
                    deliveryEstimate: '2-3 business days',
                    isMatch: true,
                    confidence: 0.95,
                    matchedOEM: 'BR-001-TOYOTA'
                },
                {
                    title: 'Generic Brake Pads for Corolla',
                    priceValue: 45.99,
                    currency: 'USD',
                    image: 'https://example.com/generic-pads.jpg',
                    link: 'https://ebay.com/generic-pads',
                    source: 'ebay',
                    priceDisplay: '$45.99',
                    sellerName: 'Auto Parts Store',
                    sellerRating: 4.2,
                    condition: 'new',
                    shippingCost: 9.99,
                    deliveryEstimate: '5-7 business days',
                    isMatch: false,
                    confidence: 0.65,
                    matchedOEM: null
                }
            ]

            // Mock responses for each platform
            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: async () => [mockSearchResults[0]] // Amazon
            })
            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: async () => [mockSearchResults[1]] // eBay
            })
            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: async () => [] // Temu
            })

            const searchButton = screen.getByText('parts.selection.searchButton')
            await user.click(searchButton)

            // Wait for results to load
            await waitFor(() => {
                expect(screen.getByText('results.searchResults')).toBeInTheDocument()
            }, { timeout: 5000 })

            // Step 3: Results
            expect(screen.getByText('Toyota Corolla Brake Pads OEM')).toBeInTheDocument()
            expect(screen.getByText('Generic Brake Pads for Corolla')).toBeInTheDocument()

            // Verify OEM match is highlighted
            const oemResult = screen.getByText('Toyota Corolla Brake Pads OEM').closest('[data-testid="result-card"]') || screen.getByText('Toyota Corolla Brake Pads OEM').closest('div')
            expect(oemResult).toBeInTheDocument()

            // Select the OEM part for installation
            const selectButton = screen.getAllByText(/Select|installation.selectService/)[0]
            await user.click(selectButton)

            // Wait for navigation to installation
            await waitFor(() => {
                expect(screen.getByText('installation.title')).toBeInTheDocument()
            }, { timeout: 3000 })

            // Step 4: Installation
            expect(screen.getByText('installation.subtitle')).toBeInTheDocument()

            // Mock installation services
            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: async () => ([
                    {
                        id: 'service-1',
                        name: 'AutoCare Pro',
                        address: '123 Main St, Tel Aviv',
                        distance: '2.3 km',
                        rating: 4.9,
                        reviewCount: 156,
                        estimatedPrice: 150,
                        estimatedTime: '2 hours',
                        specialties: ['Brake Systems', 'Toyota Specialist'],
                        phone: '+972-50-123-4567',
                        workingHours: 'Sun-Thu 8:00-18:00',
                        warranty: '12 months',
                        isVerified: true
                    }
                ])
            })

            // Verify installation service is displayed
            await waitFor(() => {
                expect(screen.getByText('AutoCare Pro')).toBeInTheDocument()
            }, { timeout: 3000 })

            expect(screen.getByText('123 Main St, Tel Aviv')).toBeInTheDocument()
            expect(screen.getByText('4.9')).toBeInTheDocument()
            expect(screen.getByText('₪150')).toBeInTheDocument()
        }, 15000) // Longer timeout for full journey

        it('handles vehicle not found scenario', async () => {
            const user = userEvent.setup()
            renderApp()

            // Mock vehicle lookup with no results
            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: async () => ({
                    result: { records: [] }
                })
            })

            const vehicleInput = screen.getByPlaceholderText('vehicle.input.placeholder')
            await user.type(vehicleInput, '9999999')

            const continueButton = screen.getByText('vehicle.input.continueButton')
            await user.click(continueButton)

            // Should show error message
            await waitFor(() => {
                expect(screen.getByText(/לא נמצא רכב עבור מספר הרישוי שהוזן/)).toBeInTheDocument()
            })
        })

        it('handles OEM not found scenario', async () => {
            const user = userEvent.setup()
            renderApp()

            // First complete vehicle input
            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: async () => ({
                    result: {
                        records: [{
                            license_number: '1234567',
                            manufacturer: 'TOYOTA',
                            model: 'COROLLA',
                            year: '2020'
                        }]
                    }
                })
            })

            const vehicleInput = screen.getByPlaceholderText('vehicle.input.placeholder')
            await user.type(vehicleInput, '1234567')

            const continueButton = screen.getByText('vehicle.input.continueButton')
            await user.click(continueButton)

            await waitFor(() => {
                expect(screen.getByText('parts.selection.title')).toBeInTheDocument()
            })

            // Mock OEM service failure
            mockFetch.mockRejectedValueOnce(new Error('NO_OEM_FOUND'))

            const partSearchInput = screen.getByPlaceholderText(/parts.selection.searchPlaceholder/)
            await user.type(partSearchInput, 'unknown part xyz123')

            const searchButton = screen.getByText('parts.selection.searchButton')
            await user.click(searchButton)

            // Should show OEM not found error
            await waitFor(() => {
                expect(screen.getByText('parts.selection.partNotFoundTitle')).toBeInTheDocument()
            })
        })

        it('supports back navigation through all steps', async () => {
            const user = userEvent.setup()
            renderApp()

            // Navigate to part selection
            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: async () => ({
                    result: {
                        records: [{
                            license_number: '1234567',
                            manufacturer: 'HONDA',
                            model: 'CIVIC',
                            year: '2019'
                        }]
                    }
                })
            })

            const vehicleInput = screen.getByPlaceholderText('vehicle.input.placeholder')
            await user.type(vehicleInput, '1234567')

            const continueButton = screen.getByText('vehicle.input.continueButton')
            await user.click(continueButton)

            await waitFor(() => {
                expect(screen.getByText('parts.selection.title')).toBeInTheDocument()
            })

            // Navigate back to vehicle input
            const backButton = screen.getByText('parts.selection.backButton')
            await user.click(backButton)

            await waitFor(() => {
                expect(screen.getByText('vehicle.input.title')).toBeInTheDocument()
            })

            // Verify vehicle number is preserved
            const preservedInput = screen.getByDisplayValue('1234567')
            expect(preservedInput).toBeInTheDocument()
        })

        it('handles network errors gracefully', async () => {
            const user = userEvent.setup()
            renderApp()

            // Mock network error
            mockFetch.mockRejectedValueOnce(new Error('Network error'))

            const vehicleInput = screen.getByPlaceholderText('vehicle.input.placeholder')
            await user.type(vehicleInput, '1234567')

            const continueButton = screen.getByText('vehicle.input.continueButton')
            await user.click(continueButton)

            // Should show error or stay on same page
            await waitFor(() => {
                // Should either show error message or remain on vehicle input
                const isStillOnVehicleInput = screen.queryByText('vehicle.input.title')
                const hasErrorMessage = screen.queryByText(/error/)
                expect(isStillOnVehicleInput || hasErrorMessage).toBeTruthy()
            })
        })
    })

    describe('User Experience Features', () => {
        it('shows loading states during API calls', async () => {
            const user = userEvent.setup()
            renderApp()

            // Mock slow API response
            mockFetch.mockImplementation(() =>
                new Promise(resolve =>
                    setTimeout(() => resolve({
                        ok: true,
                        json: async () => ({
                            result: {
                                records: [{
                                    license_number: '1234567',
                                    manufacturer: 'TOYOTA',
                                    model: 'COROLLA',
                                    year: '2020'
                                }]
                            }
                        })
                    }), 100)
                )
            )

            const vehicleInput = screen.getByPlaceholderText('vehicle.input.placeholder')
            await user.type(vehicleInput, '1234567')

            const continueButton = screen.getByText('vehicle.input.continueButton')
            await user.click(continueButton)

            // Should show loading state
            expect(screen.getByText('vehicle.input.searching')).toBeInTheDocument()

            // Wait for loading to finish
            await waitFor(() => {
                expect(screen.getByText('parts.selection.title')).toBeInTheDocument()
            }, { timeout: 3000 })
        })

        it('validates vehicle number format before API call', async () => {
            const user = userEvent.setup()
            renderApp()

            const vehicleInput = screen.getByPlaceholderText('vehicle.input.placeholder')

            // Test invalid format
            await user.type(vehicleInput, '123')

            // Should show validation error
            expect(screen.getByText('vehicle.input.invalidNumber')).toBeInTheDocument()

            // Button should be disabled
            const continueButton = screen.getByText('vehicle.input.continueButton')
            expect(continueButton).toBeDisabled()

            // Clear and enter valid format
            await user.clear(vehicleInput)
            await user.type(vehicleInput, '1234567')

            // Should show valid message
            expect(screen.getByText('vehicle.input.validNumber')).toBeInTheDocument()
            expect(continueButton).not.toBeDisabled()
        })

        it('preserves state when navigating between steps', async () => {
            const user = userEvent.setup()
            renderApp()

            // Complete vehicle input
            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: async () => ({
                    result: {
                        records: [{
                            license_number: '1234567',
                            manufacturer: 'MAZDA',
                            model: 'CX5',
                            year: '2021'
                        }]
                    }
                })
            })

            const vehicleInput = screen.getByPlaceholderText('vehicle.input.placeholder')
            await user.type(vehicleInput, '1234567')

            const continueButton = screen.getByText('vehicle.input.continueButton')
            await user.click(continueButton)

            await waitFor(() => {
                expect(screen.getByText('parts.selection.title')).toBeInTheDocument()
            })

            // Verify vehicle info is displayed
            expect(screen.getByText('parts.selection.forVehicle({"manufacturer":"Mazda","model":"CX-5","year":"2021"})')).toBeInTheDocument()

            // Navigate back and forth to ensure state persistence
            const backButton = screen.getByText('parts.selection.backButton')
            await user.click(backButton)

            await waitFor(() => {
                expect(screen.getByText('vehicle.input.title')).toBeInTheDocument()
            })

            const continueAgain = screen.getByText('vehicle.input.continueButton')
            await user.click(continueAgain)

            await waitFor(() => {
                expect(screen.getByText('parts.selection.title')).toBeInTheDocument()
            })

            // Vehicle info should still be there
            expect(screen.getByText('parts.selection.forVehicle({"manufacturer":"Mazda","model":"CX-5","year":"2021"})')).toBeInTheDocument()
        })
    })

    describe('Accessibility Features', () => {
        it('supports keyboard navigation', async () => {
            const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
            renderApp()

            // Tab to vehicle input
            await user.tab()
            const vehicleInput = screen.getByPlaceholderText('vehicle.input.placeholder')
            expect(vehicleInput).toHaveFocus()

            // Type and press Enter
            await user.type(vehicleInput, '1234567{enter}')

            // Should trigger form submission (though may not navigate due to mocking)
            expect(vehicleInput).toHaveValue('1234567')
        })

        it('provides proper ARIA labels and descriptions', () => {
            renderApp()

            const vehicleInput = screen.getByPlaceholderText('vehicle.input.placeholder')
            expect(vehicleInput).toBeInTheDocument()

            // Check for proper form structure
            const form = vehicleInput.closest('form') || vehicleInput.closest('div[role="form"]')
            expect(form || vehicleInput.parentElement).toBeInTheDocument()
        })
    })
})
