import type { SearchState, SearchStep, FiltersState, InstallationService } from './searchTypes';
import type { PlatformSearchResult } from '@/services/platformSearchService';

export type Action =
  | { type: 'SET_STEP'; step: SearchStep }
  | { type: 'SET_VEHICLE_NUMBER'; value: string }
  | { type: 'SET_VEHICLE_INFO'; info: SearchState['vehicleInfo'] }
  | { type: 'SET_VEHICLE_VALIDATION'; value: SearchState['vehicleValidation'] }
  | { type: 'SET_PART_QUERY'; value: string }
  | { type: 'SET_SELECTED_CATEGORY'; id: string }
  | { type: 'SET_SELECTED_PLATFORMS'; ids: string[] }
  | { type: 'SET_RESULTS'; results: PlatformSearchResult[] }
  | { type: 'PATCH_PROGRESS'; platformId: string; patch: Partial<SearchState['searchProgress'][string]> }
  | { type: 'RESET_PROGRESS' }
  | { type: 'SET_LOADING'; value: boolean }
  | { type: 'SET_FILTERS'; filters: Partial<FiltersState> }
  | { type: 'SET_SELECTED_PART'; part: PlatformSearchResult | null }
  | { type: 'SET_INSTALLATION_SERVICES'; services: InstallationService[] }
  | { type: 'RESET_FLOW' };

export const initialState: SearchState = {
  currentStep: 'VEHICLE_INPUT',

  vehicleNumber: '',
  vehicleInfo: null,
  vehicleValidation: null,

  partQuery: '',
  selectedCategoryId: '',

  selectedPlatforms: [],
  searchResults: [],
  searchProgress: {},

  isLoading: false,

  selectedPart: null,
  installationServices: [],

  filters: {
    condition: [],
    priceRange: [0, 10000],
    inStockOnly: false,
    sortBy: 'price'
  }
};

export function searchReducer(state: SearchState, action: Action): SearchState {
  switch (action.type) {
    case 'SET_STEP':
      return { ...state, currentStep: action.step };
    case 'SET_VEHICLE_NUMBER':
      return { ...state, vehicleNumber: action.value };
    case 'SET_VEHICLE_INFO':
      return { ...state, vehicleInfo: action.info };
    case 'SET_VEHICLE_VALIDATION':
      return { ...state, vehicleValidation: action.value };
    case 'SET_PART_QUERY':
      return { ...state, partQuery: action.value };
    case 'SET_SELECTED_CATEGORY':
      return { ...state, selectedCategoryId: action.id };
    case 'SET_SELECTED_PLATFORMS':
      return { ...state, selectedPlatforms: action.ids };
    case 'SET_RESULTS':
      return { ...state, searchResults: action.results };
    case 'PATCH_PROGRESS':
      return {
        ...state,
        searchProgress: {
          ...state.searchProgress,
          [action.platformId]: {
            ...(state.searchProgress[action.platformId] || { isSearching: false, isComplete: false, resultsCount: 0 }),
            ...action.patch
          }
        }
      };
    case 'RESET_PROGRESS':
      return { ...state, searchProgress: {} };
    case 'SET_LOADING':
      return { ...state, isLoading: action.value };
    case 'SET_FILTERS':
      return { ...state, filters: { ...state.filters, ...action.filters } };
    case 'SET_SELECTED_PART':
      return { ...state, selectedPart: action.part };
    case 'SET_INSTALLATION_SERVICES':
      return { ...state, installationServices: action.services };
    case 'RESET_FLOW':
      return initialState;
    default:
      return state;
  }
}
