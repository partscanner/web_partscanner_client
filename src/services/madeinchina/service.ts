// src/services/madeinchina/service.ts
import { MadeInChinaProduct } from './types';
import { madeInChinaGetProductDetails, madeInChinaHealthCheck, madeInChinaSearchProducts } from './client';
import { convertMadeInChinaToSearchResult } from './mappers';
import { PlatformSearchResult } from '../platform-search/types';

export class MadeInChinaApiService {
    static async searchProducts(
        query: string,
        options: {
            page?: number;
            country?: string;
            make?: string;
            model?: string;
            year?: string;
            engine?: string;
            vin?: string;
            oemNumbers?: string[];
        } = {}
    ): Promise<MadeInChinaProduct[]> {
        return madeInChinaSearchProducts(query, options);
    }

    /** Search for car parts with vehicle context for vetting */
    static async searchCarParts(
        partName: string,
        vehicleInfo?: any,
        country: string = 'US'
    ): Promise<PlatformSearchResult[]> {
        try {
            const options = {
                country,
                make: vehicleInfo?.manufacturer,
                model: vehicleInfo?.model,
                year: vehicleInfo?.year?.toString(),
                engine: vehicleInfo?.engine,
                // VIN is NOT passed to marketplace endpoints for privacy
            };

            const products = await madeInChinaSearchProducts(partName, options);
            return products.map(convertMadeInChinaToSearchResult);
        } catch (err) {
            console.error('Error searching car parts on MadeInChina:', err);
            return [];
        }
    }

    static async getProductDetails(productId: string, country: string = 'US') {
        return madeInChinaGetProductDetails(productId, country);
    }

    static convertToSearchResult(product: MadeInChinaProduct) {
        return convertMadeInChinaToSearchResult(product);
    }

    static async checkServiceHealth(): Promise<boolean> {
        return madeInChinaHealthCheck();
    }
}
