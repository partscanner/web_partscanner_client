/**
 * Vehicle Input E2E Tests
 * 
 * End-to-end tests for the vehicle input flow, testing the complete
 * user journey from UI interaction through backend integration.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import React from 'react'
import App from '../../app/App'
import { VehicleDTO } from '../../services/gov/types'

// Mock the backend API responses
const mockFetch = vi.fn()
global.fetch = mockFetch

// Mock environment config
vi.mock('../../config/env', () => ({
    env: {
        API_BASE_URL: 'http://localhost:3001/api',
        BACKEND_BASE: 'http://localhost:3001',
        LOCALE_DEFAULT: 'he',
        NODE_ENV: 'test',
        DEV: true,
        PROD: false,
        FEATURES: []
    },
    getBackendBase: vi.fn(() => 'http://localhost:3001'),
    getLocale: vi.fn(() => 'he'),
    getFeatures: vi.fn(() => [])
}))

// Mock i18n
const mockT = (key: string) => {
    const translations: Record<string, string> = {
        'vehicle.input.title': 'מה מספר הרכב שלך?',
        'vehicle.input.subtitle': 'הכנס את מספר הרכב כדי לקבל חלקים מותאמים במיוחד עבורו',
        'vehicle.input.governmentNotice': 'מחובר למאגר הרכבים הממשלתי של ישראל',
        'vehicle.input.placeholder': 'הכנס מספר רכב (למשל: 123-45-678)',
        'vehicle.input.continueButton': 'המשך לבחירת חלק',
        'vehicle.input.searching': 'מחפש פרטי רכב...',
        'vehicle.input.validNumber': 'מספר רכב תקין ✓',
        'vehicle.input.invalidNumber': 'מספר רכב לא תקין (צריך להיות 7-8 ספרות)',
        'vehicle.error.notFound': 'לא נמצא רכב עבור מספר הרישוי שהוזן. אנא בדוק את המספר ונסה שוב.',
        'vehicle.error.server': 'שגיאת שרת פנימית. אנא נסה שוב מאוחר יותר.',
        'vehicle.error.validation': 'מספר רכב לא תקין. הכנס מספר בן 7-8 ספרות.',
        'vehicle.error.network': 'שגיאת רשת. אנא בדוק את החיבור לאינטרנט ונסה שוב.',
        'parts.selection.title': 'איזה חלק אתה מחפש?',
        'common.error': 'שגיאה',
        'common.close': 'סגור'
    }
    return translations[key] || key
}

vi.mock('react-i18next', () => ({
    useTranslation: () => ({
        t: mockT,
        i18n: {
            changeLanguage: vi.fn(),
        },
    }),
}))

// Mock lucide-react icons
vi.mock('lucide-react', () => ({
    ArrowRight: () => <div data - testid="arrow-right-icon">→</div>,
  CheckCircle: () => <div data - testid="check-circle-icon" >✓</div>,
  Loader2: () => <div data - testid="loader-icon" >⟳</div>,
  Car: () => <div data - testid="car-icon" >🚗</div>,
  AlertCircle: () => <div data - testid="alert-circle-icon" >⚠</div>,
  X: () => <div data - testid="x-icon" >×</div>,
  Settings: () => <div data - testid="settings-icon" >⚙</div>,
}))

// Mock HealthGate
vi.mock('../../app/HealthGate', () => ({
    default: ({ children }: { children: React.ReactNode }) => (
        <div data - testid= "health-gate" > { children } </div>
  ),
}))

describe('Vehicle Input E2E Tests', () => {
    const user = userEvent.setup()

    beforeEach(() => {
        vi.clearAllMocks()
    })

    const mockValidVehicle: VehicleDTO = {
        licenseNumber: '123-45-67',
        manufacturer: 'TOYOTA',
        model: 'COROLLA',
        year: 2020,
        color: 'WHITE',
        vin: 'JTDBU4EE8B9123456',
        engine: '2ZR-FE'
    }

    describe('Successful Vehicle Lookup Flow', () => {
        it('completes successful 7-digit license lookup and transitions to part selection', async () => {
            // Mock successful API response
            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: () => Promise.resolve(mockValidVehicle),
            })

            render(<App />)

            // Verify we're on the vehicle input step
            expect(screen.getByText('מה מספר הרכב שלך?')).toBeInTheDocument()

            // Find and interact with the input field
            const input = screen.getByPlaceholderText('הכנס מספר רכב (למשל: 123-45-678)')

            // Enter a 7-digit license number
            await user.type(input, '1234567')

            // Verify validation feedback appears
            await waitFor(() => {
                expect(screen.getByText('מספר רכב תקין ✓')).toBeInTheDocument()
            })

            // Click continue button
            const continueButton = screen.getByText('המשך לבחירת חלק')
            await user.click(continueButton)

            // Verify API call was made with correct endpoint
            await waitFor(() => {
                expect(mockFetch).toHaveBeenCalledWith(
                    'http://localhost:3001/api/gov/vehicle/1234567',
                    expect.objectContaining({
                        method: 'GET',
                        headers: {
                            'Accept': 'application/json',
                            'Content-Type': 'application/json',
                        },
                    })
                )
            })

            // Verify transition to part selection step
            await waitFor(() => {
                expect(screen.getByText('איזה חלק אתה מחפש?')).toBeInTheDocument()
            }, { timeout: 3000 })
        })

        it('completes successful 8-digit license lookup and transitions to part selection', async () => {
            const mockVehicle8Digit = { ...mockValidVehicle, licenseNumber: '123-45-678' }

            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: () => Promise.resolve(mockVehicle8Digit),
            })

            render(<App />)

            const input = screen.getByPlaceholderText('הכנס מספר רכב (למשל: 123-45-678)')

            // Enter an 8-digit license number
            await user.type(input, '12345678')

            // Verify validation and continue
            await waitFor(() => {
                expect(screen.getByText('מספר רכב תקין ✓')).toBeInTheDocument()
            })

            const continueButton = screen.getByText('המשך לבחירת חלק')
            await user.click(continueButton)

            // Verify API call
            await waitFor(() => {
                expect(mockFetch).toHaveBeenCalledWith(
                    'http://localhost:3001/api/gov/vehicle/12345678',
                    expect.objectContaining({
                        method: 'GET',
                    })
                )
            })

            // Verify successful transition
            await waitFor(() => {
                expect(screen.getByText('איזה חלק אתה מחפש?')).toBeInTheDocument()
            }, { timeout: 3000 })
        })

        it('handles formatted license numbers correctly', async () => {
            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: () => Promise.resolve(mockValidVehicle),
            })

            render(<App />)

            const input = screen.getByPlaceholderText('הכנס מספר רכב (למשל: 123-45-678)')

            // Enter a formatted license number
            await user.type(input, '123-45-67')

            await waitFor(() => {
                expect(screen.getByText('מספר רכב תקין ✓')).toBeInTheDocument()
            })

            const continueButton = screen.getByText('המשך לבחירת חלק')
            await user.click(continueButton)

            // API should receive the formatted number as-is
            await waitFor(() => {
                expect(mockFetch).toHaveBeenCalledWith(
                    'http://localhost:3001/api/gov/vehicle/123-45-67',
                    expect.objectContaining({
                        method: 'GET',
                    })
                )
            })
        })
    })

    describe('Error Handling Scenarios', () => {
        it('displays 404 vehicle not found error with localized message', async () => {
            // Mock 404 response
            mockFetch.mockResolvedValueOnce({
                ok: false,
                status: 404,
                statusText: 'Not Found',
                json: () => Promise.resolve({
                    error: 'Vehicle not found for license 1234567'
                }),
            })

            render(<App />)

            const input = screen.getByPlaceholderText('הכנס מספר רכב (למשל: 123-45-678)')
            await user.type(input, '1234567')

            const continueButton = screen.getByText('המשך לבחירת חלק')
            await user.click(continueButton)

            // Wait for error popup to appear
            await waitFor(() => {
                expect(screen.getByText('שגיאה')).toBeInTheDocument() // Error popup title
                expect(screen.getByText('לא נמצא רכב עבור מספר הרישוי שהוזן. אנא בדוק את המספר ונסה שוב.')).toBeInTheDocument()
            }, { timeout: 3000 })

            // Verify we're still on vehicle input step (didn't transition)
            expect(screen.getByText('מה מספר הרכב שלך?')).toBeInTheDocument()
        })

        it('displays 500 server error with localized message', async () => {
            // Mock 500 response
            mockFetch.mockResolvedValueOnce({
                ok: false,
                status: 500,
                statusText: 'Internal Server Error',
                json: () => Promise.resolve({
                    error: 'Internal server error'
                }),
            })

            render(<App />)

            const input = screen.getByPlaceholderText('הכנס מספר רכב (למשל: 123-45-678)')
            await user.type(input, '1234567')

            const continueButton = screen.getByText('המשך לבחירת חלק')
            await user.click(continueButton)

            await waitFor(() => {
                expect(screen.getByText('שגיאת שרת פנימית. אנא נסה שוב מאוחר יותר.')).toBeInTheDocument()
            }, { timeout: 3000 })
        })

        it('displays network error with localized message', async () => {
            // Mock network failure
            mockFetch.mockRejectedValueOnce(new Error('Network error'))

            render(<App />)

            const input = screen.getByPlaceholderText('הכנס מספר רכב (למשל: 123-45-678)')
            await user.type(input, '1234567')

            const continueButton = screen.getByText('המשך לבחירת חלק')
            await user.click(continueButton)

            await waitFor(() => {
                expect(screen.getByText('שגיאת רשת. אנא בדוק את החיבור לאינטרנט ונסה שוב.')).toBeInTheDocument()
            }, { timeout: 3000 })
        })

        it('can dismiss error popup and retry', async () => {
            // First attempt fails
            mockFetch.mockResolvedValueOnce({
                ok: false,
                status: 404,
                statusText: 'Not Found',
                json: () => Promise.resolve({ error: 'Vehicle not found' }),
            })

            render(<App />)

            const input = screen.getByPlaceholderText('הכנס מספר רכב (למשל: 123-45-678)')
            await user.type(input, '1234567')

            const continueButton = screen.getByText('המשך לבחירת חלק')
            await user.click(continueButton)

            // Wait for error popup
            await waitFor(() => {
                expect(screen.getByText('לא נמצא רכב עבור מספר הרישוי שהוזן. אנא בדוק את המספר ונסה שוב.')).toBeInTheDocument()
            })

            // Close the popup
            const closeButton = screen.getByTestId('x-icon').closest('button')
            if (closeButton) {
                await user.click(closeButton)
            }

            // Error should be gone
            await waitFor(() => {
                expect(screen.queryByText('לא נמצא רכב עבור מספר הרישוי שהוזן. אנא בדוק את המספר ונסה שוב.')).not.toBeInTheDocument()
            })

            // Now try with a successful response
            await user.clear(input)
            await user.type(input, '1234568')

            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: () => Promise.resolve(mockValidVehicle),
            })

            await user.click(continueButton)

            // Should succeed this time
            await waitFor(() => {
                expect(screen.getByText('איזה חלק אתה מחפש?')).toBeInTheDocument()
            }, { timeout: 3000 })
        })
    })

    describe('Input Validation', () => {
        it('shows validation error for invalid license numbers', async () => {
            render(<App />)

            const input = screen.getByPlaceholderText('הכנס מספר רכב (למשל: 123-45-678)')

            // Test various invalid inputs
            const invalidInputs = ['123', 'abc123', '1234567890', '12345ab']

            for (const invalidInput of invalidInputs) {
                await user.clear(input)
                await user.type(input, invalidInput)

                await waitFor(() => {
                    expect(screen.getByText('מספר רכב לא תקין (צריך להיות 7-8 ספרות)')).toBeInTheDocument()
                })

                // Continue button should be disabled
                const continueButton = screen.getByText('המשך לבחירת חלק').closest('button')
                expect(continueButton).toBeDisabled()
            }
        })

        it('enables continue button only for valid license numbers', async () => {
            render(<App />)

            const input = screen.getByPlaceholderText('הכנס מספר רכב (למשל: 123-45-678)')
            const continueButton = screen.getByText('המשך לבחירת חלק').closest('button')

            // Initially disabled
            expect(continueButton).toBeDisabled()

            // Still disabled for invalid input
            await user.type(input, '123')
            expect(continueButton).toBeDisabled()

            // Enabled for valid input
            await user.clear(input)
            await user.type(input, '1234567')

            await waitFor(() => {
                expect(screen.getByText('מספר רכב תקין ✓')).toBeInTheDocument()
            })

            expect(continueButton).not.toBeDisabled()
        })

        it('clears validation when input is cleared', async () => {
            render(<App />)

            const input = screen.getByPlaceholderText('הכנס מספר רכב (למשל: 123-45-678)')

            // Type valid input
            await user.type(input, '1234567')

            await waitFor(() => {
                expect(screen.getByText('מספר רכב תקין ✓')).toBeInTheDocument()
            })

            // Clear input
            await user.clear(input)

            // Validation message should be gone
            await waitFor(() => {
                expect(screen.queryByText('מספר רכב תקין ✓')).not.toBeInTheDocument()
            })
        })
    })

    describe('Loading States', () => {
        it('shows loading state during API call', async () => {
            // Create a hanging promise to test loading state
            let resolvePromise: (value: any) => void
            const hangingPromise = new Promise((resolve) => {
                resolvePromise = resolve
            })

            mockFetch.mockReturnValueOnce(hangingPromise)

            render(<App />)

            const input = screen.getByPlaceholderText('הכנס מספר רכב (למשל: 123-45-678)')
            await user.type(input, '1234567')

            const continueButton = screen.getByText('המשך לבחירת חלק')
            await user.click(continueButton)

            // Should show loading state
            await waitFor(() => {
                expect(screen.getByText('מחפש פרטי רכב...')).toBeInTheDocument()
                expect(screen.getByTestId('loader-icon')).toBeInTheDocument()
            })

            // Button should be disabled during loading
            expect(continueButton.closest('button')).toBeDisabled()

            // Resolve the promise to complete the test
            resolvePromise!({
                ok: true,
                json: () => Promise.resolve(mockValidVehicle),
            })

            // Loading should disappear
            await waitFor(() => {
                expect(screen.queryByText('מחפש פרטי רכב...')).not.toBeInTheDocument()
            }, { timeout: 3000 })
        })
    })

    describe('Privacy and Security', () => {
        it('does not include VIN in API request URL', async () => {
            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: () => Promise.resolve(mockValidVehicle),
            })

            render(<App />)

            const input = screen.getByPlaceholderText('הכנס מספר רכב (למשל: 123-45-678)')
            await user.type(input, '1234567')

            const continueButton = screen.getByText('המשך לבחירת חלק')
            await user.click(continueButton)

            await waitFor(() => {
                expect(mockFetch).toHaveBeenCalledWith(
                    'http://localhost:3001/api/gov/vehicle/1234567',
                    expect.any(Object)
                )
            })

            // Verify the URL doesn't contain VIN or other sensitive data
            const fetchCallUrl = mockFetch.mock.calls[0][0]
            expect(fetchCallUrl).not.toContain('JTDBU4EE8B9123456') // VIN should not be in URL
            expect(fetchCallUrl).toBe('http://localhost:3001/api/gov/vehicle/1234567')
        })

        it('uses correct backend endpoint (never hits government API directly)', async () => {
            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: () => Promise.resolve(mockValidVehicle),
            })

            render(<App />)

            const input = screen.getByPlaceholderText('הכנס מספר רכב (למשל: 123-45-678)')
            await user.type(input, '1234567')

            const continueButton = screen.getByText('המשך לבחירת חלק')
            await user.click(continueButton)

            await waitFor(() => {
                expect(mockFetch).toHaveBeenCalled()
            })

            const fetchCallUrl = mockFetch.mock.calls[0][0]

            // Should use our backend proxy
            expect(fetchCallUrl).toContain('localhost:3001/api/gov/vehicle')

            // Should NOT hit government API directly
            expect(fetchCallUrl).not.toContain('data.gov.il')
            expect(fetchCallUrl).not.toContain('datastore_search')
        })
    })
})
