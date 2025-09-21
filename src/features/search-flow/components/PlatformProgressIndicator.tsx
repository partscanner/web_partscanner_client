import React from 'react';
import { useTranslation } from 'react-i18next';
import { Loader2, CheckCircle } from 'lucide-react';
import { Platform } from '../../../services/platform-search/types';

interface ProgressEntry {
    isSearching: boolean;
    isComplete: boolean;
    resultsCount: number;
    error?: string;
}

interface PlatformProgressIndicatorProps {
    platforms: Platform[];
    selectedPlatforms: string[];
    searchProgress: Record<string, ProgressEntry>;
}

export default function PlatformProgressIndicator({
    platforms,
    selectedPlatforms,
    searchProgress
}: PlatformProgressIndicatorProps) {
    const { t } = useTranslation();

    if (Object.keys(searchProgress).length === 0) return null;

    return (
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {selectedPlatforms.map((pid) => {
                    const platform = platforms.find((p) => p.id === pid);
                    const progress = searchProgress[pid] || { isSearching: false, isComplete: false, resultsCount: 0 };

                    if (!platform) return null;

                    return (
                        <div
                            key={pid}
                            className={`p-5 rounded-xl border-2 transition-all duration-300 ${progress.isComplete
                                    ? 'border-green-300 bg-gradient-to-br from-green-50 to-emerald-50 shadow-md'
                                    : progress.isSearching
                                        ? 'border-blue-300 bg-gradient-to-br from-blue-50 to-indigo-50 shadow-md'
                                        : 'border-gray-200 bg-gray-50'
                                }`}
                        >
                            <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-3">
                                    <span className="text-2xl">{platform.logo}</span>
                                    <span className="font-semibold text-gray-800">{platform.name}</span>
                                </div>
                                {progress.isSearching && <Loader2 className="w-5 h-5 animate-spin text-blue-600" />}
                                {progress.isComplete && <CheckCircle className="w-5 h-5 text-green-600" />}
                            </div>
                            <div className="text-sm font-medium text-gray-600">
                                {progress.isComplete
                                    ? `${progress.resultsCount} ${t('results.resultsFound')}`
                                    : progress.isSearching
                                        ? t('results.status.searching')
                                        : t('results.status.waiting')}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
