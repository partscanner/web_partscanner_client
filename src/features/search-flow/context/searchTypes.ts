import type { VehicleDTO } from '../../../services/gov/types';
import type { PlatformSearchResult, MarketplaceSearchResponse } from '../../../services/platform-search/types';

export type SearchStep = 'VEHICLE_INPUT' | 'PART_SELECTION' | 'RESULTS' | 'INSTALLATION';

export interface VehicleValidation {
  isValid: boolean;
  message: string;
}

export interface FiltersState {
  condition: string[];
  priceRange: [number, number];
  inStockOnly: boolean;
  sortBy: 'price' | 'rating' | 'delivery' | 'platform';
}

export interface ProgressEntry {
  isSearching: boolean;
  isComplete: boolean;
  resultsCount: number;
  error?: string;
}

export interface InstallationService {
  id: string;
  name: string;
  rating: number;
  price: number;
  location: string;
  phone: string;
  address: string;
  workingHours: string;
  specialties: string[];
  estimatedTime: string;
  warranty: string;
  image: string;
  distance: string;
  reviews: number;
  verified: boolean;
}

export interface SearchState {
  currentStep: SearchStep;

  vehicleNumber: string;
  vehicleInfo: VehicleDTO | null;
  vehicleValidation: VehicleValidation | null;

  partQuery: string;
  selectedCategoryId: string;

  selectedPlatforms: string[];
  searchResults: PlatformSearchResult[]; // Legacy format (deprecated)
  searchResponse: MarketplaceSearchResponse | null; // New marketplace response format
  searchProgress: Record<string, ProgressEntry>;

  isLoading: boolean;

  // Results → Installation
  selectedPart: PlatformSearchResult | null;
  installationServices: InstallationService[];

  filters: FiltersState;
  errorMessage: string | null;
}
