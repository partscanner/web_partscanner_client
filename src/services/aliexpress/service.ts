// src/services/aliexpress/service.ts
import { AliExpressProduct } from './types';
import { aliExpressGetProductDetails, aliExpressHealthCheck, aliExpressSearchProducts } from './client';
import { convertAliExpressToSearchResult } from './mappers';
import { PlatformSearchResult } from '../platform-search/types';

export class AliExpressApiService {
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
    ): Promise<AliExpressProduct[]> {
        return aliExpressSearchProducts(query, options);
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

            const products = await aliExpressSearchProducts(partName, options);
            return products.map(convertAliExpressToSearchResult);
        } catch (err) {
            console.error('Error searching car parts on AliExpress:', err);
            return [];
        }
    }

    static async getProductDetails(productId: string, country: string = 'US') {
        return aliExpressGetProductDetails(productId, country);
    }

    static convertToSearchResult(product: AliExpressProduct) {
        return convertAliExpressToSearchResult(product);
    }

    static async checkServiceHealth(): Promise<boolean> {
        return aliExpressHealthCheck();
    }
}
