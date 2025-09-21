/**
 * SearchProvider Tests
 * 
 * Tests the SearchProvider context component, state initialization,
 * and dispatch functionality.
 */

import React from 'react'
import { render, screen, act, renderHook } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { SearchProvider, useSearchContext } from './SearchProvider'

// Mock the persistence module
vi.mock('./persistence', () => ({
    loadStateFromStorage: vi.fn(() => null),
    saveStateToStorage: vi.fn(),
    usePersistence: vi.fn()
}))

// Mock platform search service
vi.mock('../../../services/platform-search/service', () => ({
    getPlatforms: vi.fn(() => [
        { id: 'amazon', name: 'Amazon', isActive: true },
        { id: 'ebay', name: 'eBay', isActive: true },
        { id: 'temu', name: 'Temu', isActive: false }
    ])
}))

describe('SearchProvider', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('renders children correctly', () => {
        render(
            <SearchProvider>
                <div data-testid="child">Test Child</div>
            </SearchProvider>
        )

        expect(screen.getByTestId('child')).toBeInTheDocument()
    })

    it('provides initial state correctly', () => {
        const TestComponent = () => {
            const { state } = useSearchContext()
            return (
                <div>
                    <span data-testid="current-step">{state.currentStep}</span>
                    <span data-testid="vehicle-number">{state.vehicleNumber}</span>
                    <span data-testid="is-loading">{state.isLoading.toString()}</span>
                </div>
            )
        }

        render(
            <SearchProvider>
                <TestComponent />
            </SearchProvider>
        )

        expect(screen.getByTestId('current-step')).toHaveTextContent('VEHICLE_INPUT')
        expect(screen.getByTestId('vehicle-number')).toHaveTextContent('')
        expect(screen.getByTestId('is-loading')).toHaveTextContent('false')
    })

    it('initializes selected platforms with active platforms', () => {
        const TestComponent = () => {
            const { state } = useSearchContext()
            return (
                <div data-testid="selected-platforms">
                    {JSON.stringify(state.selectedPlatforms)}
                </div>
            )
        }

        render(
            <SearchProvider>
                <TestComponent />
            </SearchProvider>
        )

        const selectedPlatforms = JSON.parse(
            screen.getByTestId('selected-platforms').textContent || '[]'
        )
        expect(selectedPlatforms).toEqual(['amazon', 'ebay'])
    })

    it('provides dispatch function', () => {
        const TestComponent = () => {
            const { dispatch } = useSearchContext()

            const handleClick = () => {
                dispatch({ type: 'SET_VEHICLE_NUMBER', value: 'test-123' })
            }

            return <button onClick={handleClick} data-testid="dispatch-button">Dispatch</button>
        }

        render(
            <SearchProvider>
                <TestComponent />
            </SearchProvider>
        )

        expect(screen.getByTestId('dispatch-button')).toBeInTheDocument()
    })

    it('throws error when useSearchContext is used outside provider', () => {
        // Capture console.error to prevent test noise
        const originalError = console.error
        console.error = vi.fn()

        const TestComponent = () => {
            useSearchContext()
            return <div>Should not render</div>
        }

        expect(() => render(<TestComponent />)).toThrow(
            'useSearchContext must be used within a SearchProvider'
        )

        console.error = originalError
    })

    it('updates state when dispatch is called', () => {
        const TestComponent = () => {
            const { state, dispatch } = useSearchContext()

            const updateVehicleNumber = () => {
                dispatch({ type: 'SET_VEHICLE_NUMBER', value: 'new-vehicle-123' })
            }

            return (
                <div>
                    <span data-testid="vehicle-number">{state.vehicleNumber}</span>
                    <button onClick={updateVehicleNumber} data-testid="update-button">
                        Update
                    </button>
                </div>
            )
        }

        render(
            <SearchProvider>
                <TestComponent />
            </SearchProvider>
        )

        expect(screen.getByTestId('vehicle-number')).toHaveTextContent('')

        act(() => {
            screen.getByTestId('update-button').click()
        })

        expect(screen.getByTestId('vehicle-number')).toHaveTextContent('new-vehicle-123')
    })

    it('handles step changes correctly', () => {
        const TestComponent = () => {
            const { state, dispatch } = useSearchContext()

            const goToPartSelection = () => {
                dispatch({ type: 'SET_STEP', step: 'PART_SELECTION' })
            }

            return (
                <div>
                    <span data-testid="current-step">{state.currentStep}</span>
                    <button onClick={goToPartSelection} data-testid="next-step-button">
                        Next Step
                    </button>
                </div>
            )
        }

        render(
            <SearchProvider>
                <TestComponent />
            </SearchProvider>
        )

        expect(screen.getByTestId('current-step')).toHaveTextContent('VEHICLE_INPUT')

        act(() => {
            screen.getByTestId('next-step-button').click()
        })

        expect(screen.getByTestId('current-step')).toHaveTextContent('PART_SELECTION')
    })

    it('handles loading state correctly', () => {
        const TestComponent = () => {
            const { state, dispatch } = useSearchContext()

            const setLoading = () => {
                dispatch({ type: 'SET_LOADING', value: true })
            }

            return (
                <div>
                    <span data-testid="loading">{state.isLoading.toString()}</span>
                    <button onClick={setLoading} data-testid="set-loading-button">
                        Set Loading
                    </button>
                </div>
            )
        }

        render(
            <SearchProvider>
                <TestComponent />
            </SearchProvider>
        )

        expect(screen.getByTestId('loading')).toHaveTextContent('false')

        act(() => {
            screen.getByTestId('set-loading-button').click()
        })

        expect(screen.getByTestId('loading')).toHaveTextContent('true')
    })

    it('handles error state correctly', () => {
        const TestComponent = () => {
            const { state, dispatch } = useSearchContext()

            const setError = () => {
                dispatch({ type: 'SET_ERROR', message: 'Test error message' })
            }

            const clearError = () => {
                dispatch({ type: 'CLEAR_ERROR' })
            }

            return (
                <div>
                    <span data-testid="error">{state.errorMessage || 'no-error'}</span>
                    <button onClick={setError} data-testid="set-error-button">
                        Set Error
                    </button>
                    <button onClick={clearError} data-testid="clear-error-button">
                        Clear Error
                    </button>
                </div>
            )
        }

        render(
            <SearchProvider>
                <TestComponent />
            </SearchProvider>
        )

        expect(screen.getByTestId('error')).toHaveTextContent('no-error')

        act(() => {
            screen.getByTestId('set-error-button').click()
        })

        expect(screen.getByTestId('error')).toHaveTextContent('Test error message')

        act(() => {
            screen.getByTestId('clear-error-button').click()
        })

        expect(screen.getByTestId('error')).toHaveTextContent('no-error')
    })

    it('handles flow reset correctly', () => {
        const TestComponent = () => {
            const { state, dispatch } = useSearchContext()

            const modifyState = () => {
                dispatch({ type: 'SET_VEHICLE_NUMBER', value: 'test-123' })
                dispatch({ type: 'SET_STEP', step: 'RESULTS' })
                dispatch({ type: 'SET_LOADING', value: true })
            }

            const resetFlow = () => {
                dispatch({ type: 'RESET_FLOW' })
            }

            return (
                <div>
                    <span data-testid="step">{state.currentStep}</span>
                    <span data-testid="vehicle">{state.vehicleNumber}</span>
                    <span data-testid="loading">{state.isLoading.toString()}</span>
                    <button onClick={modifyState} data-testid="modify-button">
                        Modify
                    </button>
                    <button onClick={resetFlow} data-testid="reset-button">
                        Reset
                    </button>
                </div>
            )
        }

        render(
            <SearchProvider>
                <TestComponent />
            </SearchProvider>
        )

        // Modify state
        act(() => {
            screen.getByTestId('modify-button').click()
        })

        expect(screen.getByTestId('step')).toHaveTextContent('RESULTS')
        expect(screen.getByTestId('vehicle')).toHaveTextContent('test-123')
        expect(screen.getByTestId('loading')).toHaveTextContent('true')

        // Reset state
        act(() => {
            screen.getByTestId('reset-button').click()
        })

        expect(screen.getByTestId('step')).toHaveTextContent('VEHICLE_INPUT')
        expect(screen.getByTestId('vehicle')).toHaveTextContent('')
        expect(screen.getByTestId('loading')).toHaveTextContent('false')
    })
})
