/**
 * OEM Optional Notice Component Tests
 * 
 * Unit tests for the OemOptionalNotice component that displays
 * when OEM extraction fails but search proceeds with fallback.
 */

import React from 'react'
import { render, screen } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import OemOptionalNotice from './OemOptionalNotice'

// Mock i18n
const mockT = vi.fn((key: string) => {
    const translations: Record<string, string> = {
        'results.oem.optionalNotice': 'We couldn\'t verify an exact OEM for this query. Showing best matches by search.',
        'results.oem.tryDifferentQuery': 'Try refining the part name for better accuracy.'
    }
    return translations[key] || key
})

vi.mock('react-i18next', () => ({
    useTranslation: () => ({
        t: mockT,
        i18n: { changeLanguage: vi.fn() }
    })
}))

// Mock Lucide icons
vi.mock('lucide-react', () => ({
    Info: ({ className, ...props }: any) => (
        <div data-testid="info-icon" className={className} {...props}>
            Info
        </div>
    )
}))

describe('OemOptionalNotice Component', () => {
    afterEach(() => {
        vi.clearAllMocks()
    })

    describe('Rendering Logic', () => {
        it('should render notice when show=true', () => {
            render(<OemOptionalNotice show={true} />)

            // Should render the notice content
            expect(screen.getByText('We couldn\'t verify an exact OEM for this query. Showing best matches by search.')).toBeInTheDocument()
            expect(screen.getByText('Try refining the part name for better accuracy.')).toBeInTheDocument()
            expect(screen.getByTestId('info-icon')).toBeInTheDocument()

            // Verify i18n keys were called
            expect(mockT).toHaveBeenCalledWith('results.oem.optionalNotice')
            expect(mockT).toHaveBeenCalledWith('results.oem.tryDifferentQuery')
        })

        it('should NOT render notice when show=false', () => {
            render(<OemOptionalNotice show={false} />)

            // Should not render any content
            expect(screen.queryByText('We couldn\'t verify an exact OEM for this query. Showing best matches by search.')).not.toBeInTheDocument()
            expect(screen.queryByText('Try refining the part name for better accuracy.')).not.toBeInTheDocument()
            expect(screen.queryByTestId('info-icon')).not.toBeInTheDocument()

            // Should not call i18n when not rendering
            expect(mockT).not.toHaveBeenCalled()
        })

        it('should return null when show=false', () => {
            const { container } = render(<OemOptionalNotice show={false} />)

            // Container should be empty (component returns null)
            expect(container.firstChild).toBeNull()
        })
    })

    describe('Styling and Structure', () => {
        it('should have correct CSS classes for info banner styling', () => {
            render(<OemOptionalNotice show={true} />)

            // Check main container has info banner styling
            const mainContainer = screen.getByText('We couldn\'t verify an exact OEM for this query. Showing best matches by search.').closest('div')
            expect(mainContainer?.closest('div')).toHaveClass('bg-blue-50', 'border-l-4', 'border-blue-400', 'p-4', 'mb-6', 'rounded-r-lg')

            // Check icon has proper styling
            const icon = screen.getByTestId('info-icon')
            expect(icon).toHaveClass('h-5', 'w-5', 'text-blue-400')
            expect(icon).toHaveAttribute('aria-hidden', 'true')
        })

        it('should have proper text styling for accessibility', () => {
            render(<OemOptionalNotice show={true} />)

            // Check main message styling
            const mainMessage = screen.getByText('We couldn\'t verify an exact OEM for this query. Showing best matches by search.')
            expect(mainMessage).toHaveClass('font-medium', 'mb-1')
            expect(mainMessage.parentElement).toHaveClass('text-sm', 'text-blue-800')

            // Check secondary message styling
            const secondaryMessage = screen.getByText('Try refining the part name for better accuracy.')
            expect(secondaryMessage).toHaveClass('text-blue-600')
        })

        it('should have proper spacing and layout structure', () => {
            render(<OemOptionalNotice show={true} />)

            // Check flex layout structure
            const flexContainer = screen.getByTestId('info-icon').closest('.flex')
            expect(flexContainer).toBeInTheDocument()

            // Check icon container
            const iconContainer = screen.getByTestId('info-icon').parentElement
            expect(iconContainer).toHaveClass('flex-shrink-0')

            // Check text container  
            const textContainer = screen.getByText('We couldn\'t verify an exact OEM for this query. Showing best matches by search.').closest('.ml-3')
            expect(textContainer).toBeInTheDocument()
        })
    })

    describe('Accessibility', () => {
        it('should have proper ARIA attributes', () => {
            render(<OemOptionalNotice show={true} />)

            // Icon should be hidden from screen readers (decorative)
            const icon = screen.getByTestId('info-icon')
            expect(icon).toHaveAttribute('aria-hidden', 'true')
        })

        it('should have semantic structure for screen readers', () => {
            render(<OemOptionalNotice show={true} />)

            // Should have clear text hierarchy
            const mainMessage = screen.getByText('We couldn\'t verify an exact OEM for this query. Showing best matches by search.')
            const secondaryMessage = screen.getByText('Try refining the part name for better accuracy.')

            // Both messages should be present and readable
            expect(mainMessage).toBeInTheDocument()
            expect(secondaryMessage).toBeInTheDocument()

            // Should be contained within a single focusable region
            const container = mainMessage.closest('[class*="bg-blue-50"]')
            expect(container).toBeInTheDocument()
        })
    })

    describe('i18n Integration', () => {
        it('should use correct translation keys', () => {
            render(<OemOptionalNotice show={true} />)

            // Verify exact translation keys are used
            expect(mockT).toHaveBeenCalledWith('results.oem.optionalNotice')
            expect(mockT).toHaveBeenCalledWith('results.oem.tryDifferentQuery')
            expect(mockT).toHaveBeenCalledTimes(2)
        })

        it('should handle translation fallback gracefully', () => {
            // Mock translation function to return keys as-is (fallback behavior)
            const fallbackT = vi.fn((key: string) => key)
            vi.mocked(mockT).mockImplementation(fallbackT)

            render(<OemOptionalNotice show={true} />)

            // Should render the translation keys themselves when translation fails
            expect(screen.getByText('results.oem.optionalNotice')).toBeInTheDocument()
            expect(screen.getByText('results.oem.tryDifferentQuery')).toBeInTheDocument()
        })
    })

    describe('Component Props', () => {
        it('should accept show prop correctly', () => {
            const { rerender } = render(<OemOptionalNotice show={false} />)

            // Initially hidden
            expect(screen.queryByTestId('info-icon')).not.toBeInTheDocument()

            // Show when prop changes
            rerender(<OemOptionalNotice show={true} />)
            expect(screen.getByTestId('info-icon')).toBeInTheDocument()

            // Hide when prop changes back
            rerender(<OemOptionalNotice show={false} />)
            expect(screen.queryByTestId('info-icon')).not.toBeInTheDocument()
        })
    })
})
