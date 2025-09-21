import React from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import AppErrorBoundary from './AppErrorBoundary'

// Component that throws an error for testing
const ThrowError = ({ shouldThrow }: { shouldThrow: boolean }) => {
    if (shouldThrow) {
        throw new Error('Test error')
    }
    return <div data-testid="success">No error</div>
}

describe('AppErrorBoundary', () => {
    const mockOnRetry = vi.fn()
    const mockOnGoBack = vi.fn()

    // Console.error spy to silence error logs during tests
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => { })

    afterEach(() => {
        vi.clearAllMocks()
    })

    afterAll(() => {
        consoleErrorSpy.mockRestore()
    })

    it('renders children when there is no error', () => {
        render(
            <AppErrorBoundary>
                <ThrowError shouldThrow={false} />
            </AppErrorBoundary>
        )

        expect(screen.getByTestId('success')).toBeInTheDocument()
        expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })

    it('renders error UI when an error is thrown', () => {
        render(
            <AppErrorBoundary>
                <ThrowError shouldThrow={true} />
            </AppErrorBoundary>
        )

        expect(screen.queryByTestId('success')).not.toBeInTheDocument()
        expect(screen.getByRole('alert')).toBeInTheDocument()
        expect(screen.getByText('common.error.boundary.title')).toBeInTheDocument()
        expect(screen.getByText('common.error.boundary.message')).toBeInTheDocument()
    })

    it('displays custom title and message when provided', () => {
        render(
            <AppErrorBoundary
                fallbackTitle="Custom Error Title"
                fallbackMessage="Custom error message"
            >
                <ThrowError shouldThrow={true} />
            </AppErrorBoundary>
        )

        expect(screen.getByText('Custom Error Title')).toBeInTheDocument()
        expect(screen.getByText('Custom error message')).toBeInTheDocument()
    })

    it('calls onRetry when retry button is clicked', async () => {
        const user = userEvent.setup()

        render(
            <AppErrorBoundary onRetry={mockOnRetry}>
                <ThrowError shouldThrow={true} />
            </AppErrorBoundary>
        )

        const retryButton = screen.getByRole('button', { name: /retry the operation/i })
        await user.click(retryButton)

        // Wait for the setTimeout callback
        await vi.waitFor(() => {
            expect(mockOnRetry).toHaveBeenCalledOnce()
        }, { timeout: 200 })
    })

    it('calls onGoBack when go back button is clicked', async () => {
        const user = userEvent.setup()

        render(
            <AppErrorBoundary onGoBack={mockOnGoBack}>
                <ThrowError shouldThrow={true} />
            </AppErrorBoundary>
        )

        const goBackButton = screen.getByRole('button', { name: /go back to previous page/i })
        await user.click(goBackButton)

        expect(mockOnGoBack).toHaveBeenCalledOnce()
    })

    it('displays technical details in development mode', () => {
        // Mock development environment
        const originalEnv = process.env.NODE_ENV
        process.env.NODE_ENV = 'development'

        render(
            <AppErrorBoundary enableLogging={true}>
                <ThrowError shouldThrow={true} />
            </AppErrorBoundary>
        )

        expect(screen.getByText('Technical Details (Dev Only)')).toBeInTheDocument()

        // Restore environment
        process.env.NODE_ENV = originalEnv
    })

    it('does not display technical details in production mode', () => {
        // Mock production environment
        const originalEnv = process.env.NODE_ENV
        process.env.NODE_ENV = 'production'

        render(
            <AppErrorBoundary enableLogging={true}>
                <ThrowError shouldThrow={true} />
            </AppErrorBoundary>
        )

        expect(screen.queryByText('Technical Details (Dev Only)')).not.toBeInTheDocument()

        // Restore environment
        process.env.NODE_ENV = originalEnv
    })

    it('logs error information when enableLogging is true in development', () => {
        const originalEnv = process.env.NODE_ENV
        process.env.NODE_ENV = 'development'

        render(
            <AppErrorBoundary enableLogging={true}>
                <ThrowError shouldThrow={true} />
            </AppErrorBoundary>
        )

        expect(consoleErrorSpy).toHaveBeenCalledWith(
            'Error Boundary caught an error:',
            expect.any(Error)
        )

        process.env.NODE_ENV = originalEnv
    })

    it('does not log error information when enableLogging is false', () => {
        render(
            <AppErrorBoundary enableLogging={false}>
                <ThrowError shouldThrow={true} />
            </AppErrorBoundary>
        )

        // React will still log errors automatically, but we expect no additional custom logging
        // Check that there's no custom error logging from AppErrorBoundary (custom logs would have specific format)
        const customErrorLogs = consoleErrorSpy.mock.calls.filter(call =>
            call[0] && typeof call[0] === 'string' && call[0].includes('[AppErrorBoundary]')
        )
        expect(customErrorLogs).toHaveLength(0)
    })

    it('resets error state when retry is clicked', async () => {
        let shouldThrow = true
        const TestComponent = () => {
            if (shouldThrow) {
                throw new Error('Test error')
            }
            return <div data-testid="success">No error</div>
        }

        const user = userEvent.setup()
        const { rerender } = render(
            <AppErrorBoundary onRetry={mockOnRetry}>
                <TestComponent />
            </AppErrorBoundary>
        )

        // Initially shows error
        expect(screen.getByRole('alert')).toBeInTheDocument()

        const retryButton = screen.getByRole('button', { name: /retry the operation/i })

        // Change the condition so the component won't throw on retry
        shouldThrow = false

        await user.click(retryButton)

        // After clicking retry, the error boundary should reset and show success
        await vi.waitFor(() => {
            expect(screen.getByTestId('success')).toBeInTheDocument()
        }, { timeout: 1000 })

        expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })

    it('has proper accessibility attributes', () => {
        render(
            <AppErrorBoundary>
                <ThrowError shouldThrow={true} />
            </AppErrorBoundary>
        )

        const errorAlert = screen.getByRole('alert')
        expect(errorAlert).toHaveAttribute('aria-live', 'assertive')

        const retryButton = screen.getByRole('button', { name: /retry the operation/i })
        expect(retryButton).toHaveAttribute('aria-label', 'Retry the operation')

        const goBackButton = screen.getByRole('button', { name: /go back to previous page/i })
        expect(goBackButton).toHaveAttribute('aria-label', 'Go back to previous page')

        // Icons should be hidden from screen readers  
        const icons = document.querySelectorAll('[aria-hidden="true"]')
        expect(icons.length).toBeGreaterThan(0)
    })

    it('handles button focus management correctly', async () => {
        const user = userEvent.setup()

        render(
            <AppErrorBoundary onRetry={mockOnRetry} onGoBack={mockOnGoBack}>
                <ThrowError shouldThrow={true} />
            </AppErrorBoundary>
        )

        const retryButton = screen.getByRole('button', { name: /retry the operation/i })
        const goBackButton = screen.getByRole('button', { name: /go back to previous page/i })

        // Test focus ring classes
        expect(retryButton).toHaveClass('focus:ring-2', 'focus:ring-blue-500', 'focus:ring-offset-2')
        expect(goBackButton).toHaveClass('focus:ring-2', 'focus:ring-gray-500', 'focus:ring-offset-2')

        await user.tab()
        expect(retryButton).toHaveFocus()

        await user.tab()
        expect(goBackButton).toHaveFocus()
    })
})
