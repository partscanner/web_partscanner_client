import type { SearchState, SearchStep, FiltersState, InstallationService } from './searchTypes';
import type { PlatformSearchResult, MarketplaceSearchResponse } from '../../../services/platform-search/types';

export type Action =
  | { type: 'SET_STEP'; step: SearchStep }
  | { type: 'SET_VEHICLE_NUMBER'; value: string }
  | { type: 'SET_VEHICLE_INFO'; info: SearchState['vehicleInfo'] }
  | { type: 'SET_VEHICLE_VALIDATION'; value: SearchState['vehicleValidation'] }
  | { type: 'SET_PART_QUERY'; value: string }
  | { type: 'SET_SELECTED_CATEGORY'; id: string }
  | { type: 'SET_SELECTED_PLATFORMS'; ids: string[] }
  | { type: 'SET_RESULTS'; results: PlatformSearchResult[] }
  | { type: 'SET_SEARCH_RESPONSE'; response: MarketplaceSearchResponse }
  | { type: 'PATCH_PROGRESS'; platformId: string; patch: Partial<SearchState['searchProgress'][string]> }
  | { type: 'RESET_PROGRESS' }
  | { type: 'SET_LOADING'; value: boolean }
  | { type: 'SET_FILTERS'; filters: Partial<FiltersState> }
  | { type: 'SET_SELECTED_PART'; part: PlatformSearchResult | null }
  | { type: 'SET_INSTALLATION_SERVICES'; services: InstallationService[] }
  | { type: 'SET_ERROR'; message: string }       // 👈 para popup
  | { type: 'CLEAR_ERROR' }                      // 👈 cerrar popup
  | { type: 'VEHICLE_NOT_FOUND' }                // 👈 vehicle lookup failed
  | { type: 'OEM_NOT_FOUND' }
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
  searchResponse: null,
  searchProgress: {},

  isLoading: false,

  selectedPart: null,
  installationServices: [],

  filters: {
    condition: [],
    priceRange: [0, 10000],
    inStockOnly: false,
    sortBy: 'price'
  },

  errorMessage: null   // 👈 popup control
};

export function searchReducer(state: SearchState, action: Action): SearchState {
  switch (action.type) {
    case 'SET_STEP':
      return { ...state, currentStep: action.step };

    case 'SET_VEHICLE_NUMBER':
      return { ...state, vehicleNumber: action.value };

    case 'SET_VEHICLE_INFO':
      // 🐛 DEBUG: Log what the reducer is receiving and storing
      console.log('📦 [searchReducer] SET_VEHICLE_INFO - Receiving action.info:', {
        ...action.info,
        vin: action.info?.vin ? `${action.info.vin.substring(0, 4)}****` : 'undefined',
        engine: action.info?.engine || 'undefined'
      });

      const newState = { ...state, vehicleInfo: action.info };

      console.log('💾 [searchReducer] SET_VEHICLE_INFO - New state vehicleInfo:', {
        ...newState.vehicleInfo,
        vin: newState.vehicleInfo?.vin ? `${newState.vehicleInfo.vin.substring(0, 4)}****` : 'undefined',
        engine: newState.vehicleInfo?.engine || 'undefined'
      });

      return newState;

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

    case 'SET_SEARCH_RESPONSE':
      return { ...state, searchResponse: action.response };

    case 'PATCH_PROGRESS':
      return {
        ...state,
        searchProgress: {
          ...state.searchProgress,
          [action.platformId]: {
            ...(state.searchProgress[action.platformId] || {
              isSearching: false,
              isComplete: false,
              resultsCount: 0
            }),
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

    case 'SET_ERROR':
      return { ...state, errorMessage: action.message };

    case 'CLEAR_ERROR':
      return { ...state, errorMessage: null };

    case 'VEHICLE_NOT_FOUND':
      return {
        ...state,
        isLoading: false,
        vehicleInfo: null,
        errorMessage: "לא נמצא רכב עבור מספר הרישוי שהוזן. אנא בדוק את המספר ונסה שוב."
      };

    case 'OEM_NOT_FOUND':
      return {
        ...state,
        currentStep: 'PART_SELECTION',
        isLoading: false,
        searchProgress: {},
        searchResults: [],
        errorMessage: "אופס, לא מצאתי את החלק המדויק, נסה להיות יותר ספציפי."
      };

    case 'RESET_FLOW':
      return initialState;

    default:
      return state;
  }
}
