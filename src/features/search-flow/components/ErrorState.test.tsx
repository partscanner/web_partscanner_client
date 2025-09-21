import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import ErrorState from './ErrorState'

describe('ErrorState Component', () => {
    const mockOnAction = vi.fn()
    const mockOnRetry = vi.fn()

    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('renders with default props', () => {
        render(<ErrorState />)

        expect(screen.getByText('common.error.title')).toBeInTheDocument()
        expect(screen.getByText('common.error.message')).toBeInTheDocument()

        // Check the main container by finding the title and checking its parent structure
        const title = screen.getByText('common.error.title')
        const container = title.closest('.bg-white')
        expect(container).toHaveClass('bg-white', 'rounded-2xl', 'shadow-lg')
    })

    it('renders with custom title and message', () => {
        const customTitle = 'Custom Error Title'
        const customMessage = 'Custom error message for testing'

        render(
            <ErrorState
                title={customTitle}
                message={customMessage}
            />
        )

        expect(screen.getByText(customTitle)).toBeInTheDocument()
        expect(screen.getByText(customMessage)).toBeInTheDocument()
    })

    it('renders action button when actionLabel and onAction provided', async () => {
        const user = userEvent.setup()

        render(
            <ErrorState
                actionLabel="Go Back"
                onAction={mockOnAction}
            />
        )

        const actionButton = screen.getByRole('button', { name: /go back/i })
        expect(actionButton).toBeInTheDocument()
        expect(actionButton).toHaveClass('bg-gray-600', 'text-white')

        await user.click(actionButton)
        expect(mockOnAction).toHaveBeenCalledOnce()
    })

    it('renders retry button when showRetry is true and onRetry provided', async () => {
        const user = userEvent.setup()

        render(
            <ErrorState
                showRetry={true}
                onRetry={mockOnRetry}
            />
        )

        const retryButton = screen.getByRole('button', { name: /common.error.retry/i })
        expect(retryButton).toBeInTheDocument()
        expect(retryButton).toHaveClass('bg-blue-600', 'text-white')

        await user.click(retryButton)
        expect(mockOnRetry).toHaveBeenCalledOnce()
    })

    it('renders both buttons when both actions are provided', () => {
        render(
            <ErrorState
                actionLabel="Go Home"
                onAction={mockOnAction}
                showRetry={true}
                onRetry={mockOnRetry}
            />
        )

        expect(screen.getByRole('button', { name: /common.error.retry/i })).toBeInTheDocument()
        expect(screen.getByRole('button', { name: /go home/i })).toBeInTheDocument()
    })

    it('does not render retry button when showRetry is false', () => {
        render(
            <ErrorState
                showRetry={false}
                onRetry={mockOnRetry}
            />
        )

        expect(screen.queryByRole('button', { name: /common.error.retry/i })).not.toBeInTheDocument()
    })

    it('does not render action button when onAction is not provided', () => {
        render(
            <ErrorState
                actionLabel="Some Action"
            />
        )

        expect(screen.queryByRole('button', { name: /some action/i })).not.toBeInTheDocument()
    })

    it('applies correct styling classes', () => {
        render(<ErrorState />)

        // Check icon container by finding it via class selector
        const iconContainer = document.querySelector('.bg-red-100.rounded-full')
        expect(iconContainer).toBeInTheDocument()
        expect(iconContainer).toHaveClass('p-4', 'rounded-full')

        // Check title styling
        const title = screen.getByText('common.error.title')
        expect(title).toHaveClass('text-2xl', 'font-bold', 'text-gray-800')

        // Check message styling
        const message = screen.getByText('common.error.message')
        expect(message).toHaveClass('text-lg', 'text-gray-600', 'mb-8')
    })

    it('uses i18n keys for default text', () => {
        render(<ErrorState />)

        // The mock returns the key itself, so we check for i18n keys
        expect(screen.getByText('common.error.title')).toBeInTheDocument()
        expect(screen.getByText('common.error.message')).toBeInTheDocument()
    })
})
