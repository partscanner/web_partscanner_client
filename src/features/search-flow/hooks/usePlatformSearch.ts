import { useCallback } from 'react';
import { PlatformSearchService } from '../../../services/platform-search/service';
import { PlatformSearchResult } from '../../../services/platform-search/types';

export function usePlatformSearch() {
    const searchAllPlatforms = useCallback(async (
        selectedPlatformIds: string[],
        query: string,
        vehicleInfo?: any,
        onPlatformComplete?: (platformId: string, results: PlatformSearchResult[]) => void,
        useOEMEnhancement = false
    ): Promise<PlatformSearchResult[]> => {
        try {
            return await PlatformSearchService.searchAllPlatforms(
                selectedPlatformIds,
                query,
                vehicleInfo,
                onPlatformComplete,
                useOEMEnhancement
            );
        } catch (error) {
            console.error('Error searching platforms:', error);
            throw error;
        }
    }, []);

    const searchInPlatform = useCallback(async (
        platformId: string,
        query: string,
        vehicleInfo?: any
    ): Promise<PlatformSearchResult[]> => {
        try {
            return await PlatformSearchService.searchInPlatform(platformId, query, vehicleInfo);
        } catch (error) {
            console.error('Error searching in platform:', error);
            return [];
        }
    }, []);

    const searchWithOEMEnhancement = useCallback(async (
        platformId: string,
        query: string,
        vehicleInfo?: any
    ): Promise<PlatformSearchResult[]> => {
        try {
            return await PlatformSearchService.searchWithOEMEnhancement(platformId, query, vehicleInfo);
        } catch (error) {
            console.error('Error searching with OEM enhancement:', error);
            throw error;
        }
    }, []);

    const getPlatforms = useCallback(() => {
        return PlatformSearchService.getPlatforms();
    }, []);

    const getVehicleImage = useCallback((vehicleInfo: any): string => {
        return PlatformSearchService.getVehicleImageForDisplay(vehicleInfo);
    }, []);

    return {
        searchAllPlatforms,
        searchInPlatform,
        searchWithOEMEnhancement,
        getPlatforms,
        getVehicleImage
    };
}
