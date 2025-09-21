/**
 * Main Entry Point Tests
 * 
 * Tests the application entry point to ensure proper initialization
 * of React root, StrictMode, and i18n configuration.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'

// Mock React DOM
const mockCreateRoot = vi.fn()
const mockRender = vi.fn()

vi.mock('react-dom/client', () => ({
    createRoot: mockCreateRoot
}))

// Mock the App component
vi.mock('./app/App', () => ({
    default: () => '<App />'
}))

// Mock i18n config import (side effect)
vi.mock('./i18n/config', () => ({}))

// Mock the CSS import
vi.mock('./index.css', () => ({}))

describe('Main Entry Point', () => {
    beforeEach(() => {
        vi.clearAllMocks()

        // Mock the DOM element
        const mockRootElement = document.createElement('div')
        mockRootElement.id = 'root'

        vi.spyOn(document, 'getElementById').mockReturnValue(mockRootElement)

        // Mock the root object returned by createRoot
        mockCreateRoot.mockReturnValue({
            render: mockRender
        })
    })

    it('initializes React application correctly', async () => {
        // Import main to trigger initialization
        await import('./main')

        // Verify createRoot was called with the root element
        expect(document.getElementById).toHaveBeenCalledWith('root')
        expect(mockCreateRoot).toHaveBeenCalledWith(
            expect.objectContaining({ id: 'root' })
        )

        // Verify render was called
        expect(mockRender).toHaveBeenCalledTimes(1)
    })

    it('throws error if root element is not found', async () => {
        // Mock getElementById to return null
        vi.spyOn(document, 'getElementById').mockReturnValue(null)

        // Clear previous imports
        vi.resetModules()

        // Expect import to throw error
        await expect(
            import('./main')
        ).rejects.toThrow()
    })

    it('renders App component within StrictMode', async () => {
        await import('./main')

        // The render call should include StrictMode wrapper
        expect(mockRender).toHaveBeenCalledWith(
            expect.objectContaining({
                type: expect.any(Object), // StrictMode symbol
                props: {
                    children: expect.any(Object) // App component
                }
            })
        )
    })
})
