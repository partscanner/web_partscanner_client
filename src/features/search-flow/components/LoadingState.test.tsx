import { render, screen } from '@testing-library/react'
import LoadingState from './LoadingState'

describe('LoadingState Component', () => {
    it('renders loading state with correct structure', () => {
        render(<LoadingState />)

        // Check main container by finding the title and checking its parent
        const title = screen.getByText('results.searchingAllPlatforms')
        const container = title.closest('.bg-white')
        expect(container).toHaveClass('bg-white', 'rounded-2xl', 'shadow-lg', 'p-12', 'text-center')
    })

    it('displays loading spinner with correct styling', () => {
        render(<LoadingState />)

        // The Loader2 icon should be rendered (mocked as text)
        expect(screen.getByText('Loader2')).toBeInTheDocument()
    })

    it('displays i18n loading messages', () => {
        render(<LoadingState />)

        // Check that i18n keys are used (mock returns the key itself)
        expect(screen.getByText('results.searchingAllPlatforms')).toBeInTheDocument()
        expect(screen.getByText('results.searchingNote')).toBeInTheDocument()
    })

    it('applies correct text styling', () => {
        render(<LoadingState />)

        const title = screen.getByText('results.searchingAllPlatforms')
        expect(title).toHaveClass('text-2xl', 'font-bold', 'text-gray-800', 'mb-3')

        const subtitle = screen.getByText('results.searchingNote')
        expect(subtitle).toHaveClass('text-lg', 'text-gray-600')
    })

    it('matches snapshot', () => {
        const { container } = render(<LoadingState />)
        expect(container.firstChild).toMatchSnapshot()
    })
})
