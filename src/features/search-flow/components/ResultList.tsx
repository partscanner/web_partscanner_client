import React from 'react';
import { useTranslation } from 'react-i18next';
import { Grid3X3 } from 'lucide-react';
import { PlatformSearchResult } from '../../../services/platform-search/types';
import ResultCard from './ResultCard';

interface ResultListProps {
    results: PlatformSearchResult[];
    onInstallationClick: () => void;
}

export default function ResultList({ results, onInstallationClick }: ResultListProps) {
    const { t } = useTranslation();

    if (results.length === 0) return null;

    return (
        <div className="space-y-6">
            {/* Results Header */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
                <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
                        <Grid3X3 className="w-7 h-7 text-blue-600" />
                        {t('results.searchResults')}
                    </h2>
                    <div className="text-lg font-semibold text-gray-600">
                        {results.length} {t('results.resultsCount')}
                    </div>
                </div>
            </div>

            {/* Results Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 items-stretch">
                {results.map((result, index) => (
                    <ResultCard
                        key={`${result.source}-${index}`}
                        result={result}
                        onInstallationClick={onInstallationClick}
                    />
                ))}
            </div>
        </div>
    );
}
