/**
 * App Component Tests
 * 
 * Tests the main application component including routing logic,
 * step rendering, and SearchProvider integration.
 */

import React from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import App from './App'

// Mock the i18n
const mockT = (key: string) => key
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
    Settings: () => <div data-testid="settings-icon">Settings</div>,
    ArrowRight: () => <div data-testid="arrow-right-icon">ArrowRight</div>,
    X: () => <div data-testid="x-icon">X</div>
}))

// Mock all the step components
vi.mock('../features/search-flow/steps/VehicleInput', () => ({
    default: () => <div data-testid="vehicle-input">Vehicle Input Step</div>
}))

vi.mock('../features/search-flow/steps/PartSelection', () => ({
    default: () => <div data-testid="part-selection">Part Selection Step</div>
}))

vi.mock('../features/search-flow/steps/Results', () => ({
    default: () => <div data-testid="results">Results Step</div>
}))

vi.mock('../features/search-flow/steps/Installation', () => ({
    default: () => <div data-testid="installation">Installation Step</div>
}))

// Mock the HealthGate
vi.mock('./HealthGate', () => ({
    default: ({ children }: { children: React.ReactNode }) => <div data-testid="health-gate">{children}</div>
}))

// Mock the shared components
vi.mock('../ui/Stepper', () => ({
    default: () => <div data-testid="stepper">Stepper</div>
}))

vi.mock('../components/Popup', () => ({
    default: ({ isOpen, title }: { isOpen: boolean; title: string }) => (
        isOpen ? <div data-testid="popup">{title}</div> : null
    )
}))

// Mock the SearchProvider and create a controllable mock
const mockDispatch = vi.fn()
const createMockState = (overrides = {}) => ({
    currentStep: 'VEHICLE_INPUT',
    vehicleNumber: '',
    vehicleValidation: null,
    isLoading: false,
    vehicleInfo: null,
    partQuery: '',
    selectedCategoryId: '',
    selectedPlatforms: [],
    searchResults: [],
    searchProgress: {},
    selectedPart: null,
    installationServices: [],
    filters: {
        condition: [],
        priceRange: [0, 10000],
        inStockOnly: false,
        sortBy: 'price'
    },
    errorMessage: null,
    ...overrides
})

let mockState = createMockState()

vi.mock('../features/search-flow/context/SearchProvider', () => ({
    SearchProvider: ({ children }: { children: React.ReactNode }) => (
        <div data-testid="search-provider">{children}</div>
    ),
    useSearchContext: () => ({
        state: mockState,
        dispatch: mockDispatch,
    }),
}))

describe('App Component', () => {
    beforeEach(() => {
        vi.clearAllMocks()
        mockState = createMockState()
    })

    it('renders with HealthGate wrapper', () => {
        render(<App />)

        expect(screen.getByTestId('health-gate')).toBeInTheDocument()
        expect(screen.getByTestId('search-provider')).toBeInTheDocument()
    })

    it('displays VehicleInput step by default', () => {
        render(<App />)

        expect(screen.getByTestId('vehicle-input')).toBeInTheDocument()
        expect(screen.getByTestId('stepper')).toBeInTheDocument()
    })

    it('displays PartSelection step when currentStep is PART_SELECTION', () => {
        mockState = createMockState({ currentStep: 'PART_SELECTION' })

        render(<App />)

        expect(screen.getByTestId('part-selection')).toBeInTheDocument()
        expect(screen.queryByTestId('vehicle-input')).not.toBeInTheDocument()
    })

    it('displays Results step when currentStep is RESULTS', () => {
        mockState = createMockState({ currentStep: 'RESULTS' })

        render(<App />)

        expect(screen.getByTestId('results')).toBeInTheDocument()
        expect(screen.queryByTestId('vehicle-input')).not.toBeInTheDocument()
    })

    it('displays Installation step when currentStep is INSTALLATION', () => {
        mockState = createMockState({ currentStep: 'INSTALLATION' })

        render(<App />)

        expect(screen.getByTestId('installation')).toBeInTheDocument()
        expect(screen.queryByTestId('vehicle-input')).not.toBeInTheDocument()
    })

    it('shows error popup when errorMessage is present', () => {
        mockState = createMockState({
            errorMessage: 'Test error message'
        })

        render(<App />)

        expect(screen.getByTestId('popup')).toBeInTheDocument()
        expect(screen.getByTestId('popup')).toHaveTextContent('common.error')
    })

    it('does not show popup when errorMessage is null', () => {
        mockState = createMockState({ errorMessage: null })

        render(<App />)

        expect(screen.queryByTestId('popup')).not.toBeInTheDocument()
    })

    it('renders with correct RTL direction', () => {
        render(<App />)

        const mainContainer = screen.getByTestId('health-gate').firstChild
        expect(mainContainer).toHaveAttribute('dir', 'rtl')
    })

    it('renders footer content', () => {
        render(<App />)

        expect(screen.getByText('app.footer.madeWithHeart')).toBeInTheDocument()
        expect(screen.getByText('app.footer.openSource')).toBeInTheDocument()
        expect(screen.getByText('app.footer.privacyFirst')).toBeInTheDocument()
    })

    it('renders with proper structure and classes', () => {
        render(<App />)

        const mainContainer = screen.getByTestId('health-gate').firstChild
        expect(mainContainer).toHaveClass('min-h-screen', 'bg-gradient-to-br', 'from-blue-50', 'to-orange-50')
    })

    it('handles unknown step gracefully', () => {
        mockState = createMockState({ currentStep: 'UNKNOWN_STEP' as any })

        // Should default to vehicle input or handle gracefully
        expect(() => render(<App />)).not.toThrow()
    })
})
