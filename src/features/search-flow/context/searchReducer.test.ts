import { searchReducer, initialState, Action } from './searchReducer'
import { SearchState } from './searchTypes'
import { mockVehicleInfo, mockPlatformSearchResults, mockInstallationServices } from '../../../test/mocks/mockData'

describe('searchReducer', () => {
    let state: SearchState

    beforeEach(() => {
        state = { ...initialState }
    })

    describe('SET_STEP', () => {
        it('should update currentStep', () => {
            const action: Action = { type: 'SET_STEP', step: 'PART_SELECTION' }
            const newState = searchReducer(state, action)

            expect(newState.currentStep).toBe('PART_SELECTION')
            expect(newState).not.toBe(state) // Ensures immutability
        })
    })

    describe('SET_VEHICLE_NUMBER', () => {
        it('should update vehicleNumber', () => {
            const action: Action = { type: 'SET_VEHICLE_NUMBER', value: '12345678' }
            const newState = searchReducer(state, action)

            expect(newState.vehicleNumber).toBe('12345678')
            expect(newState).not.toBe(state)
        })
    })

    describe('SET_VEHICLE_INFO', () => {
        it('should update vehicleInfo', () => {
            const action: Action = { type: 'SET_VEHICLE_INFO', info: mockVehicleInfo }
            const newState = searchReducer(state, action)

            expect(newState.vehicleInfo).toEqual(mockVehicleInfo)
            expect(newState).not.toBe(state)
        })
    })

    describe('SET_VEHICLE_VALIDATION', () => {
        it('should update vehicleValidation', () => {
            const validation = { isValid: true, message: 'Valid' }
            const action: Action = { type: 'SET_VEHICLE_VALIDATION', value: validation }
            const newState = searchReducer(state, action)

            expect(newState.vehicleValidation).toEqual(validation)
            expect(newState).not.toBe(state)
        })

        it('should handle null validation', () => {
            const action: Action = { type: 'SET_VEHICLE_VALIDATION', value: null }
            const newState = searchReducer(state, action)

            expect(newState.vehicleValidation).toBeNull()
        })
    })

    describe('SET_PART_QUERY', () => {
        it('should update partQuery without side effects', () => {
            const action: Action = { type: 'SET_PART_QUERY', value: 'brake pads' }
            const newState = searchReducer(state, action)

            expect(newState.partQuery).toBe('brake pads')
            expect(newState).not.toBe(state)
            // Ensure no side effects (like auto-translation)
            expect(newState.partQuery).toBe('brake pads') // Should be exactly what was set
        })
    })

    describe('SET_SELECTED_CATEGORY', () => {
        it('should update selectedCategoryId', () => {
            const action: Action = { type: 'SET_SELECTED_CATEGORY', id: 'brakes' }
            const newState = searchReducer(state, action)

            expect(newState.selectedCategoryId).toBe('brakes')
            expect(newState).not.toBe(state)
        })
    })

    describe('SET_SELECTED_PLATFORMS', () => {
        it('should update selectedPlatforms', () => {
            const platforms = ['amazon', 'ebay']
            const action: Action = { type: 'SET_SELECTED_PLATFORMS', ids: platforms }
            const newState = searchReducer(state, action)

            expect(newState.selectedPlatforms).toEqual(platforms)
            expect(newState).not.toBe(state)
        })
    })

    describe('SET_RESULTS', () => {
        it('should update searchResults', () => {
            const action: Action = { type: 'SET_RESULTS', results: mockPlatformSearchResults }
            const newState = searchReducer(state, action)

            expect(newState.searchResults).toEqual(mockPlatformSearchResults)
            expect(newState).not.toBe(state)
        })
    })

    describe('PATCH_PROGRESS', () => {
        it('should update specific platform progress', () => {
            const action: Action = {
                type: 'PATCH_PROGRESS',
                platformId: 'amazon',
                patch: { isSearching: true, isComplete: false, resultsCount: 0 }
            }
            const newState = searchReducer(state, action)

            expect(newState.searchProgress.amazon).toEqual({
                isSearching: true,
                isComplete: false,
                resultsCount: 0
            })
            expect(newState).not.toBe(state)
        })

        it('should merge with existing progress', () => {
            // Setup initial progress
            state.searchProgress = {
                amazon: { isSearching: true, isComplete: false, resultsCount: 0 }
            }

            const action: Action = {
                type: 'PATCH_PROGRESS',
                platformId: 'amazon',
                patch: { isComplete: true, resultsCount: 5 }
            }
            const newState = searchReducer(state, action)

            expect(newState.searchProgress.amazon).toEqual({
                isSearching: true, // Should keep existing value
                isComplete: true,  // Should update
                resultsCount: 5    // Should update
            })
        })
    })

    describe('RESET_PROGRESS', () => {
        it('should clear all progress', () => {
            state.searchProgress = {
                amazon: { isSearching: true, isComplete: false, resultsCount: 0 },
                ebay: { isSearching: false, isComplete: true, resultsCount: 3 }
            }

            const action: Action = { type: 'RESET_PROGRESS' }
            const newState = searchReducer(state, action)

            expect(newState.searchProgress).toEqual({})
            expect(newState).not.toBe(state)
        })
    })

    describe('SET_LOADING', () => {
        it('should update isLoading state', () => {
            const action: Action = { type: 'SET_LOADING', value: true }
            const newState = searchReducer(state, action)

            expect(newState.isLoading).toBe(true)
            expect(newState).not.toBe(state)
        })
    })

    describe('SET_FILTERS', () => {
        it('should merge filters with existing ones', () => {
            const filterUpdate = { sortBy: 'rating' as const, inStockOnly: true }
            const action: Action = { type: 'SET_FILTERS', filters: filterUpdate }
            const newState = searchReducer(state, action)

            expect(newState.filters).toEqual({
                ...initialState.filters,
                ...filterUpdate
            })
            expect(newState).not.toBe(state)
        })
    })

    describe('SET_SELECTED_PART', () => {
        it('should update selectedPart', () => {
            const part = mockPlatformSearchResults[0]
            const action: Action = { type: 'SET_SELECTED_PART', part }
            const newState = searchReducer(state, action)

            expect(newState.selectedPart).toEqual(part)
            expect(newState).not.toBe(state)
        })

        it('should handle null selectedPart', () => {
            state.selectedPart = mockPlatformSearchResults[0]
            const action: Action = { type: 'SET_SELECTED_PART', part: null }
            const newState = searchReducer(state, action)

            expect(newState.selectedPart).toBeNull()
        })
    })

    describe('SET_INSTALLATION_SERVICES', () => {
        it('should update installationServices', () => {
            const action: Action = { type: 'SET_INSTALLATION_SERVICES', services: mockInstallationServices }
            const newState = searchReducer(state, action)

            expect(newState.installationServices).toEqual(mockInstallationServices)
            expect(newState).not.toBe(state)
        })
    })

    describe('SET_ERROR and CLEAR_ERROR', () => {
        it('should set error message', () => {
            const errorMessage = 'Something went wrong'
            const action: Action = { type: 'SET_ERROR', message: errorMessage }
            const newState = searchReducer(state, action)

            expect(newState.errorMessage).toBe(errorMessage)
            expect(newState).not.toBe(state)
        })

        it('should clear error message', () => {
            state.errorMessage = 'Previous error'
            const action: Action = { type: 'CLEAR_ERROR' }
            const newState = searchReducer(state, action)

            expect(newState.errorMessage).toBeNull()
            expect(newState).not.toBe(state)
        })
    })

    describe('VEHICLE_NOT_FOUND', () => {
        it('should handle vehicle not found state', () => {
            state.isLoading = true
            state.vehicleInfo = mockVehicleInfo

            const action: Action = { type: 'VEHICLE_NOT_FOUND' }
            const newState = searchReducer(state, action)

            expect(newState.isLoading).toBe(false)
            expect(newState.vehicleInfo).toBeNull()
            expect(newState.errorMessage).toBeTruthy()
            expect(newState).not.toBe(state)
        })
    })

    describe('OEM_NOT_FOUND', () => {
        it('should handle OEM not found state', () => {
            state.isLoading = true
            state.currentStep = 'RESULTS'

            const action: Action = { type: 'OEM_NOT_FOUND' }
            const newState = searchReducer(state, action)

            expect(newState.currentStep).toBe('PART_SELECTION')
            expect(newState.isLoading).toBe(false)
            expect(newState.searchProgress).toEqual({})
            expect(newState.searchResults).toEqual([])
            expect(newState.errorMessage).toBeTruthy()
            expect(newState).not.toBe(state)
        })
    })

    describe('RESET_FLOW', () => {
        it('should reset to initial state', () => {
            // Setup modified state
            state.currentStep = 'RESULTS'
            state.vehicleNumber = '12345678'
            state.partQuery = 'brake pads'
            state.isLoading = true
            state.errorMessage = 'Some error'

            const action: Action = { type: 'RESET_FLOW' }
            const newState = searchReducer(state, action)

            expect(newState).toEqual(initialState)
            expect(newState).not.toBe(state)
        })
    })

    describe('Reducer Purity', () => {
        it('should always return a new state object', () => {
            const actions: Action[] = [
                { type: 'SET_STEP', step: 'PART_SELECTION' },
                { type: 'SET_VEHICLE_NUMBER', value: '12345678' },
                { type: 'SET_LOADING', value: true },
                { type: 'CLEAR_ERROR' }
            ]

            actions.forEach(action => {
                const newState = searchReducer(state, action)
                expect(newState).not.toBe(state)
            })
        })

        it('should not mutate original state', () => {
            const originalState = { ...state }
            const action: Action = { type: 'SET_VEHICLE_NUMBER', value: '12345678' }

            searchReducer(state, action)

            expect(state).toEqual(originalState)
        })

        it('should handle unknown action types gracefully', () => {
            const unknownAction = { type: 'UNKNOWN_ACTION' } as any
            const newState = searchReducer(state, unknownAction)

            expect(newState).toBe(state) // Should return same state for unknown actions
        })
    })
})
