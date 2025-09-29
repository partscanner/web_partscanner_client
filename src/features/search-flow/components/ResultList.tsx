import React from 'react';
import { useTranslation } from 'react-i18next';
import { Grid3X3, AlertCircle } from 'lucide-react';
import { MarketplaceSearchResponse, MarketplaceItem } from '../../../services/platform-search/types';
import ResultCard from './ResultCard';

interface ResultListProps {
    response?: MarketplaceSearchResponse;
    results?: any[]; // Legacy format for backward compatibility
    onInstallationClick: () => void;
}

/**
 * Provider order for consistent display
 */
const PROVIDER_ORDER = ['amazon', 'ebay', 'madeinchina', 'aliexpress', 'temu'] as const;

/**
 * Get display name for providers
 */
const getProviderDisplayName = (provider: string): string => {
    const names: Record<string, string> = {
        amazon: 'Amazon',
        ebay: 'eBay',
        madeinchina: 'Made-in-China',
        aliexpress: 'AliExpress',
        temu: 'Temu'
    };
    return names[provider] || provider;
};

export default function ResultList({ response, results, onInstallationClick }: ResultListProps) {
    const { t } = useTranslation();

    // Handle legacy format if response is not provided but results are
    if (!response && results) {
        return (
            <div className="space-y-6">
                <div className="bg-white rounded-2xl shadow-lg p-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
                            <Grid3X3 className="w-7 h-7 text-blue-600" />
                            {t('results.searchResults', 'Search Results')}
                        </h2>
                        <div className="text-lg font-semibold text-gray-600">
                            {results.length} {t('results.resultsCount', 'results')}
                        </div>
                    </div>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 items-stretch">
                    {results.map((result, index) => (
                        <div key={`legacy-${index}`} className="p-4 bg-gray-100 rounded-lg">
                            <div className="text-sm text-gray-600">Legacy format - please update to new marketplace response</div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (!response) {
        return (
            <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
                <div className="text-gray-600">No response data available</div>
            </div>
        );
    }

    // Count total results across all providers
    const totalResults = Object.values(response.results).reduce(
        (total, items) => total + items.length, 
        0
    );

    if (totalResults === 0) {
        return (
            <div className="space-y-6">
                {/* No results message */}
                <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
                    <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                        <Grid3X3 className="w-8 h-8 text-gray-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">
                        {t('results.noResultsTitle', 'No results found')}
                    </h3>
                    <p className="text-gray-600 mb-6">
                        {t('results.noResultsMessage', 'Try different keywords or check your vehicle information')}
                    </p>
                    
                    {/* Show errors if any providers had issues */}
                    {response.errors && Object.keys(response.errors).length > 0 && (
                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                            <h4 className="text-sm font-medium text-yellow-800 mb-2 flex items-center gap-2">
                                <AlertCircle className="w-4 h-4" />
                                {t('results.providerNotes', 'Provider Notes')}
                            </h4>
                            <div className="space-y-1">
                                {Object.entries(response.errors).map(([provider, message]) => (
                                    <div key={provider} className="text-xs text-yellow-700">
                                        <strong>{getProviderDisplayName(provider)}:</strong> {message}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* Search Summary Header */}
            {/* <div className="bg-white rounded-2xl shadow-lg p-6"> */}
                {/* <div className="flex items-center justify-between mb-4">
                    <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
                        <Grid3X3 className="w-7 h-7 text-blue-600" />
                        {t('results.searchResults', 'Search Results')}
                    </h2>
                    <div className="text-lg font-semibold text-gray-600">
                        {totalResults} {t('results.resultsCount', 'results')}
                    </div>
                </div> */}

                {/* Search Query Display */}
                {/* <div className="bg-blue-50 rounded-xl p-4 mb-4">
                    <div className="text-sm text-blue-600 font-medium mb-1">
                        {t('results.searchQuery', 'Search Query')}
                    </div>
                    <div className="text-lg font-bold text-blue-900">
                        {response.cleanSearch}
                    </div>
                    {response.parts && (
                        <div className="text-xs text-blue-700 mt-2">
                            {response.parts.maker} {response.parts.model} {response.parts.year}
                            {response.parts.submodel && ` ${response.parts.submodel}`}
                            {response.parts.engineName && ` • ${response.parts.engineName}`}
                        </div>
                    )}
                </div> */}

                {/* Provider Summary */}
                {/* <div className="flex flex-wrap gap-3">
                    {PROVIDER_ORDER.map(provider => {
                        const items = response.results[provider] || [];
                        const hasError = response.errors?.[provider];
                        
                        if (items.length === 0 && !hasError) return null;
                        
                        return (
                            <div key={provider} className="flex items-center gap-2">
                                <span className="text-sm font-medium text-gray-700">
                                    {getProviderDisplayName(provider)}:
                                </span>
                                {items.length > 0 ? (
                                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                        {items.length} results
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                        {hasError || 'no results'}
                                    </span>
                                )}
                            </div>
                        );
                    })}
                </div> */}
            {/* </div> */}

            {/* Provider Sections - Only show providers with items */}
            {PROVIDER_ORDER.map(provider => {
                const items = response.results[provider] || [];
                if (items.length === 0) return null;

                return (
                    <div key={provider} className="space-y-4">
                        {/* Provider Section Header */}
                        <div className="flex items-center justify-between">
                            <h3 className="text-xl font-bold text-gray-800">
                                {getProviderDisplayName(provider)}
                            </h3>
                            <span className="text-sm text-gray-600">
                                {items.length} {t('results.items', 'items')}
                            </span>
                        </div>

                        {/* Provider Results Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 items-stretch">
                            {items.map((item: MarketplaceItem, index: number) => (
                                <ResultCard
                                    key={`${provider}-${item.id || index}`}
                                    item={item}
                                    reqId={response.reqId}
                                    onInstallationClick={onInstallationClick}
                                />
                            ))}
                        </div>
                    </div>
                );
            })}

            {/* General Error Notes */}
            {/* {response.errors && Object.keys(response.errors).length > 0 && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-6">
                    <h4 className="text-sm font-medium text-yellow-800 mb-3 flex items-center gap-2">
                        <AlertCircle className="w-4 h-4" />
                        {t('results.providerNotes', 'Provider Notes')}
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {Object.entries(response.errors).map(([provider, message]) => (
                            <div key={provider} className="bg-yellow-100 rounded-lg p-3">
                                <div className="text-sm font-medium text-yellow-800">
                                    {getProviderDisplayName(provider)}
                                </div>
                                <div className="text-xs text-yellow-700 mt-1">
                                    {message}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )} */}
        </div>
    );
}
