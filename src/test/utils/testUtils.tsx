import React, { ReactElement } from 'react'
import { render, RenderOptions } from '@testing-library/react'
import { vi } from 'vitest'
import { SearchProvider } from '../../features/search-flow/context/SearchProvider'
import { SearchState } from '../../features/search-flow/context/searchTypes'
import { mockSearchState } from '../mocks/mockData'

// Create a custom render function that includes providers
interface CustomRenderOptions extends Omit<RenderOptions, 'wrapper'> {
    initialState?: Partial<SearchState>
    withSearchProvider?: boolean
}

const AllTheProviders: React.FC<{
    children: React.ReactNode
    initialState?: Partial<SearchState>
}> = ({ children, initialState }) => {
    // Mock the SearchProvider if initial state is provided
    if (initialState) {
        // For testing purposes, we'll create a mock provider
        const MockSearchProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
            const mockDispatch = vi.fn()
            const mockState = { ...mockSearchState, ...initialState }

            return (
                <div data-testid="mock-search-provider">
                    {children}
                </div>
            )
        }

        return <MockSearchProvider>{children}</MockSearchProvider>
    }

    return <SearchProvider>{children}</SearchProvider>
}

const customRender = (
    ui: ReactElement,
    options?: CustomRenderOptions
) => {
    const { initialState, withSearchProvider = true, ...renderOptions } = options || {}

    const wrapper = withSearchProvider
        ? ({ children }: { children: React.ReactNode }) => (
            <AllTheProviders initialState={initialState}>{children}</AllTheProviders>
        )
        : undefined

    return render(ui, { wrapper, ...renderOptions })
}

// Create a mock implementation for useSearchContext
export const createMockSearchContext = (overrides: Partial<SearchState> = {}) => {
    const state = { ...mockSearchState, ...overrides }
    const dispatch = vi.fn()

    return { state, dispatch }
}

// Helper to create mock service functions
export const createMockServiceFunction = <T,>(
    returnValue: T,
    shouldThrow = false,
    errorMessage = 'Mock service error'
) => {
    return vi.fn().mockImplementation(() => {
        if (shouldThrow) {
            throw new Error(errorMessage)
        }
        return Promise.resolve(returnValue)
    })
}

// Re-export everything from RTL
export * from '@testing-library/react'
export { customRender as render }
