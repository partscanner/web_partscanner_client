import { renderHook, act } from '@testing-library/react'
import { vi } from 'vitest'
import { usePartSelection } from './usePartSelection'
import { mockVehicleInfo, mockPlatformSearchResults } from '../../../test/mocks/mockData'

// Mock the search context
const mockDispatch = vi.fn()
const createMockState = () => ({
    vehicleInfo: mockVehicleInfo,
    selectedCategoryId: '',
    partQuery: '',
    isLoading: false,
    errorMessage: null,
    selectedPlatforms: ['amazon', 'ebay'],
    searchResults: []
})

let mockState = createMockState()

vi.mock('../context/SearchProvider', () => ({
    useSearchContext: () => ({
        state: mockState,
        dispatch: mockDispatch
    })
}))

// Mock the usePlatformSearch hook
const mockSearchAllPlatforms = vi.fn()
vi.mock('./usePlatformSearch', () => ({
    usePlatformSearch: () => ({
        searchAllPlatforms: mockSearchAllPlatforms
    })
}))

// Mock the partCategories
vi.mock('../constants/categories', () => ({
    partCategories: [
        { id: 'brakes', name: 'Brake Pads', popular: true, icon: '🛑' },
        { id: 'filters', name: 'Oil Filter', popular: true, icon: '🛢️' },
        { id: 'lights', name: 'Headlights', popular: false, icon: '💡' }
    ]
}))

describe('usePartSelection Hook', () => {
    beforeEach(() => {
        vi.clearAllMocks()
        mockSearchAllPlatforms.mockResolvedValue(mockPlatformSearchResults)
        mockState = createMockState() // Reset state for each test
    })

    it('should return expected interface', () => {
        const { result } = renderHook(() => usePartSelection())

        expect(result.current).toHaveProperty('vehicleInfo')
        expect(result.current).toHaveProperty('selectedCategoryId')
        expect(result.current).toHaveProperty('partQuery')
        expect(result.current).toHaveProperty('isLoading')
        expect(result.current).toHaveProperty('errorMessage')
        expect(result.current).toHaveProperty('selectedPlatforms')
        expect(result.current).toHaveProperty('selectCategory')
        expect(result.current).toHaveProperty('updatePartQuery')
        expect(result.current).toHaveProperty('searchAll')
        expect(result.current).toHaveProperty('goBack')
        expect(result.current).toHaveProperty('clearError')
        expect(result.current).toHaveProperty('canSearch')
        expect(result.current).toHaveProperty('categories')

        // Verify function types
        expect(typeof result.current.selectCategory).toBe('function')
        expect(typeof result.current.updatePartQuery).toBe('function')
        expect(typeof result.current.searchAll).toBe('function')
        expect(typeof result.current.goBack).toBe('function')
        expect(typeof result.current.clearError).toBe('function')
    })

    describe('selectCategory function', () => {
        it('should dispatch category selection and update part query', () => {
            const { result } = renderHook(() => usePartSelection())

            act(() => {
                result.current.selectCategory('brakes')
            })

            expect(mockDispatch).toHaveBeenCalledWith({
                type: 'SET_SELECTED_CATEGORY',
                id: 'brakes'
            })
            expect(mockDispatch).toHaveBeenCalledWith({
                type: 'SET_PART_QUERY',
                value: 'Brake Pads'
            })
        })

        it('should handle category not found', () => {
            const { result } = renderHook(() => usePartSelection())

            act(() => {
                result.current.selectCategory('nonexistent')
            })

            expect(mockDispatch).toHaveBeenCalledWith({
                type: 'SET_SELECTED_CATEGORY',
                id: 'nonexistent'
            })
            // Should not dispatch SET_PART_QUERY when category not found
            expect(mockDispatch).not.toHaveBeenCalledWith({
                type: 'SET_PART_QUERY',
                value: expect.anything()
            })
        })
    })

    describe('updatePartQuery function', () => {
        it('should dispatch part query update', () => {
            const { result } = renderHook(() => usePartSelection())

            act(() => {
                result.current.updatePartQuery('brake pads front')
            })

            expect(mockDispatch).toHaveBeenCalledWith({
                type: 'SET_PART_QUERY',
                value: 'brake pads front'
            })
        })
    })

    describe('goBack function', () => {
        it('should dispatch navigation to vehicle input', () => {
            const { result } = renderHook(() => usePartSelection())

            act(() => {
                result.current.goBack()
            })

            expect(mockDispatch).toHaveBeenCalledWith({
                type: 'SET_STEP',
                step: 'VEHICLE_INPUT'
            })
        })
    })

    describe('clearError function', () => {
        it('should dispatch clear error action', () => {
            const { result } = renderHook(() => usePartSelection())

            act(() => {
                result.current.clearError()
            })

            expect(mockDispatch).toHaveBeenCalledWith({
                type: 'CLEAR_ERROR'
            })
        })
    })

    describe('searchAll function', () => {
        beforeEach(() => {
            // Update mock state for search tests
            mockState.partQuery = 'brake pads'
            mockState.selectedPlatforms = ['amazon', 'ebay']
            mockState.searchResults = []
        })

        it('should perform complete search flow', async () => {
            const { result } = renderHook(() => usePartSelection())

            await act(async () => {
                await result.current.searchAll()
            })

            // Verify search initialization
            expect(mockDispatch).toHaveBeenCalledWith({ type: 'SET_LOADING', value: true })
            expect(mockDispatch).toHaveBeenCalledWith({ type: 'SET_STEP', step: 'RESULTS' })
            expect(mockDispatch).toHaveBeenCalledWith({ type: 'SET_RESULTS', results: [] })
            expect(mockDispatch).toHaveBeenCalledWith({ type: 'RESET_PROGRESS' })

            // Verify platform progress initialization
            expect(mockDispatch).toHaveBeenCalledWith({
                type: 'PATCH_PROGRESS',
                platformId: 'amazon',
                patch: { isSearching: true, isComplete: false, resultsCount: 0 }
            })
            expect(mockDispatch).toHaveBeenCalledWith({
                type: 'PATCH_PROGRESS',
                platformId: 'ebay',
                patch: { isSearching: true, isComplete: false, resultsCount: 0 }
            })

            // Verify platform search was called
            expect(mockSearchAllPlatforms).toHaveBeenCalledWith(
                ['amazon', 'ebay'],
                'brake pads',
                mockVehicleInfo,
                expect.any(Function), // onPlatformComplete callback
                true // useOEMEnhancement
            )

            // Verify final results set
            expect(mockDispatch).toHaveBeenCalledWith({
                type: 'SET_RESULTS',
                results: mockPlatformSearchResults
            })

            // Verify loading state cleared
            expect(mockDispatch).toHaveBeenCalledWith({ type: 'SET_LOADING', value: false })
        })

        it('should not search when partQuery is empty', async () => {
            mockState.partQuery = ''
            const { result } = renderHook(() => usePartSelection())

            await act(async () => {
                await result.current.searchAll()
            })

            expect(mockSearchAllPlatforms).not.toHaveBeenCalled()
            expect(mockDispatch).not.toHaveBeenCalledWith({ type: 'SET_LOADING', value: true })
        })

        it('should not search when no platforms selected', async () => {
            mockState.selectedPlatforms = []
            const { result } = renderHook(() => usePartSelection())

            await act(async () => {
                await result.current.searchAll()
            })

            expect(mockSearchAllPlatforms).not.toHaveBeenCalled()
            expect(mockDispatch).not.toHaveBeenCalledWith({ type: 'SET_LOADING', value: true })
        })

        it('should handle OEM not found error', async () => {
            const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => { })
            mockSearchAllPlatforms.mockRejectedValue(new Error('NO_OEM_FOUND'))

            const { result } = renderHook(() => usePartSelection())

            await act(async () => {
                await result.current.searchAll()
            })

            expect(mockDispatch).toHaveBeenCalledWith({ type: 'OEM_NOT_FOUND' })
            expect(mockDispatch).toHaveBeenCalledWith({ type: 'SET_LOADING', value: false })

            consoleErrorSpy.mockRestore()
        })

        it('should handle general search errors', async () => {
            const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => { })
            mockSearchAllPlatforms.mockRejectedValue(new Error('Network error'))

            const { result } = renderHook(() => usePartSelection())

            await act(async () => {
                await result.current.searchAll()
            })

            expect(mockDispatch).toHaveBeenCalledWith({
                type: 'SET_ERROR',
                message: 'Search failed. Please try again.'
            })
            expect(mockDispatch).toHaveBeenCalledWith({ type: 'SET_LOADING', value: false })

            consoleErrorSpy.mockRestore()
        })
    })

    describe('computed values', () => {
        it('should calculate canSearch correctly - valid conditions', () => {
            mockState.partQuery = 'brake pads'
            mockState.selectedPlatforms = ['amazon']

            const { result } = renderHook(() => usePartSelection())
            expect(result.current.canSearch).toBe(true)
        })

        it('should calculate canSearch correctly - empty query', () => {
            mockState.partQuery = ''
            mockState.selectedPlatforms = ['amazon']

            const { result } = renderHook(() => usePartSelection())
            expect(result.current.canSearch).toBe(false)
        })

        it('should calculate canSearch correctly - no platforms', () => {
            mockState.partQuery = 'brake pads'
            mockState.selectedPlatforms = []

            const { result } = renderHook(() => usePartSelection())
            expect(result.current.canSearch).toBe(false)
        })

        it('should return categories from constants', () => {
            const { result } = renderHook(() => usePartSelection())

            expect(result.current.categories).toHaveLength(3)
            expect(result.current.categories[0]).toEqual({
                id: 'brakes',
                name: 'Brake Pads',
                popular: true,
                icon: '🛑'
            })
        })
    })

    describe('state properties', () => {
        it('should return current state values', () => {
            const { result } = renderHook(() => usePartSelection())

            expect(result.current.vehicleInfo).toEqual(mockVehicleInfo)
            expect(result.current.selectedCategoryId).toBe('')
            expect(result.current.partQuery).toBe('')
            expect(result.current.isLoading).toBe(false)
            expect(result.current.errorMessage).toBeNull()
            expect(result.current.selectedPlatforms).toEqual(['amazon', 'ebay'])
        })
    })

    describe('Integration validation', () => {
        it('should validate hook structure and function availability', () => {
            const { result } = renderHook(() => usePartSelection())

            // Verify all required hook interface methods exist
            expect(typeof result.current.selectCategory).toBe('function')
            expect(typeof result.current.updatePartQuery).toBe('function')
            expect(typeof result.current.searchAll).toBe('function')
            expect(typeof result.current.goBack).toBe('function')
            expect(typeof result.current.clearError).toBe('function')

            // Verify computed properties work correctly
            expect(typeof result.current.canSearch).toBe('boolean')
            expect(Array.isArray(result.current.categories)).toBe(true)
        })
    })
})
