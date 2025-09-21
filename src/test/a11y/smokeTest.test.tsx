/**
 * Accessibility Smoke Tests
 * 
 * Tests key application components for accessibility violations using axe-core.
 * These tests should run quickly and catch critical a11y issues.
 */

import React from 'react'
import { render } from '@testing-library/react'
import { axe, toHaveNoViolations } from 'jest-axe'
import { expect, describe, it, beforeAll } from 'vitest'

// Test setup
expect.extend(toHaveNoViolations)

// Mock i18n
const mockT = (key: string) => key

vi.mock('react-i18next', () => ({
    useTranslation: () => ({
        t: mockT,
        i18n: {
            changeLanguage: vi.fn(),
        },
    }),
}))

// Mock the search context
vi.mock('../../features/search-flow/context/SearchProvider', () => ({
    useSearchContext: () => ({
        state: {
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
        },
        dispatch: vi.fn(),
    }),
    SearchProvider: ({ children }: { children: React.ReactNode }) => (
        <div>{children}</div>
    ),
}))

// Mock the hooks used by Results and Installation components
vi.mock('../../features/search-flow/hooks/useResults', () => ({
    useResults: () => ({
        platforms: [],
        sortOrder: 'asc' as const,
        showThankYouPopup: false,
        handleSearch: vi.fn(),
        handleSortChange: vi.fn(),
        handleSortOrderChange: vi.fn(),
        togglePlatform: vi.fn(),
        goBack: vi.fn(),
        resetSearch: vi.fn(),
        handleRefreshSearch: vi.fn(),
        handleThankYou: vi.fn(),
        closeThankYou: vi.fn(),
    }),
}))

vi.mock('../../features/search-flow/hooks/useInstallation', () => ({
    useInstallation: () => ({
        services: [],
        isLoading: false,
        selectedPart: null,
        vehicleInfo: null,
        selectService: vi.fn(),
        goBack: vi.fn(),
        newSearch: vi.fn(),
        loadInstallationServices: vi.fn(),
    }),
}))

vi.mock('../../features/search-flow/hooks/usePartSelection', () => ({
    usePartSelection: () => ({
        vehicleInfo: null,
        selectedCategoryId: '',
        partQuery: '',
        isLoading: false,
        errorMessage: null,
        selectCategory: vi.fn(),
        updatePartQuery: vi.fn(),
        searchAll: vi.fn(),
        goBack: vi.fn(),
        clearError: vi.fn(),
        canSearch: false,
    }),
}))

// Import components after mocking
import VehicleInput from '../../features/search-flow/steps/VehicleInput'
import PartSelection from '../../features/search-flow/steps/PartSelection'
import Results from '../../features/search-flow/steps/Results'
import Installation from '../../features/search-flow/steps/Installation'
import AppErrorBoundary from '../../ui/AppErrorBoundary'
import ErrorState from '../../features/search-flow/components/ErrorState'
import LoadingState from '../../features/search-flow/components/LoadingState'
import VehicleInputField from '../../features/search-flow/components/VehicleInputField'

describe('Accessibility Smoke Tests', () => {
    beforeAll(() => {
        // Configure axe for testing
        // Disable some rules that are not relevant for isolated component testing
        vi.setConfig({
            globalSetup: ['./src/test/setup.ts'],
        })
    })

    it('VehicleInput should have no accessibility violations', async () => {
        const { container } = render(<VehicleInput />)
        const results = await axe(container, {
            rules: {
                // Skip landmark rules for isolated component testing
                'landmark-one-main': { enabled: false },
                'page-has-heading-one': { enabled: false },
                'region': { enabled: false },
            },
        })
        expect(results).toHaveNoViolations()
    })

    it('PartSelection should have no accessibility violations', async () => {
        const { container } = render(<PartSelection />)
        const results = await axe(container, {
            rules: {
                'landmark-one-main': { enabled: false },
                'page-has-heading-one': { enabled: false },
                'region': { enabled: false },
            },
        })
        expect(results).toHaveNoViolations()
    })

    it('Results should have no accessibility violations', async () => {
        const { container } = render(<Results />)
        const results = await axe(container, {
            rules: {
                'landmark-one-main': { enabled: false },
                'page-has-heading-one': { enabled: false },
                'region': { enabled: false },
            },
        })
        expect(results).toHaveNoViolations()
    })

    it('Installation should have no accessibility violations', async () => {
        const { container } = render(<Installation />)
        const results = await axe(container, {
            rules: {
                'landmark-one-main': { enabled: false },
                'page-has-heading-one': { enabled: false },
                'region': { enabled: false },
            },
        })
        expect(results).toHaveNoViolations()
    })

    it('ErrorState should have no accessibility violations', async () => {
        const { container } = render(
            <ErrorState
                title="Test Error"
                message="Test error message"
                onRetry={() => { }}
            />
        )
        const results = await axe(container, {
            rules: {
                'landmark-one-main': { enabled: false },
                'page-has-heading-one': { enabled: false },
                'region': { enabled: false },
            },
        })
        expect(results).toHaveNoViolations()
    })

    it('LoadingState should have no accessibility violations', async () => {
        const { container } = render(
            <LoadingState message="Loading..." />
        )
        const results = await axe(container)
        expect(results).toHaveNoViolations()
    })

    it('VehicleInputField should have no accessibility violations', async () => {
        const { container } = render(
            <VehicleInputField
                value=""
                placeholder="Enter vehicle number"
                validation={null}
                onChange={() => { }}
                onSubmit={() => { }}
            />
        )
        const results = await axe(container)
        expect(results).toHaveNoViolations()
    })

    it('AppErrorBoundary error state should have no accessibility violations', async () => {
        // Mock a component that throws an error
        const ThrowError = () => {
            throw new Error('Test error')
        }

        const { container } = render(
            <AppErrorBoundary>
                <ThrowError />
            </AppErrorBoundary>
        )

        const results = await axe(container, {
            rules: {
                'landmark-one-main': { enabled: false },
                'page-has-heading-one': { enabled: false },
                'region': { enabled: false },
            },
        })
        expect(results).toHaveNoViolations()
    })
})
