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

/**
 * Active providers to display in progress indicator
 * TODO: Re-enable madeinchina, aliexpress, and temu when those sources are active
 */
const ACTIVE_PROVIDER_IDS = ['amazon', 'ebay'] as const;

export default function PlatformProgressIndicator({
    platforms,
    selectedPlatforms,
    searchProgress
}: PlatformProgressIndicatorProps) {
    const { t } = useTranslation();

    if (Object.keys(searchProgress).length === 0) return null;

    // Filter to only show active providers (Amazon and eBay)
    const activePlatformIds = selectedPlatforms.filter((pid) =>
        ACTIVE_PROVIDER_IDS.includes(pid as typeof ACTIVE_PROVIDER_IDS[number])
    );

    if (activePlatformIds.length === 0) return null;

    return (
        <div className="mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 md:max-w-4xl md:mx-auto">
                {activePlatformIds.map((pid) => {
                    const platform = platforms.find((p) => p.id === pid);
                    const progress = searchProgress[pid] || { isSearching: false, isComplete: false, resultsCount: 0 };

                    if (!platform) return null;

                    const isComplete = progress.isComplete;
                    const isSearching = progress.isSearching;

                    return (
                        <div
                            key={pid}
                            className={`
                                relative
                                rounded-2xl
                                border
                                transition-colors duration-150
                                p-5 sm:p-6 md:p-7
                                ${isComplete
                                    ? 'border-emerald-200 bg-emerald-50 dark:border-emerald-800/50 dark:bg-emerald-950/30 hover:bg-emerald-100 dark:hover:bg-emerald-950/50'
                                    : isSearching
                                        ? 'border-blue-200 bg-blue-50 dark:border-blue-800/50 dark:bg-blue-950/30 hover:bg-blue-100 dark:hover:bg-blue-950/50'
                                        : 'border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-800/70'
                                }
                            `}
                            aria-label={`${platform.name} search ${isComplete ? 'complete' : isSearching ? 'in progress' : 'waiting'}`}
                            tabIndex={0}
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3 sm:gap-4">
                                    {/* Platform Logo/Icon - Subtle */}
                                    <div className="flex-shrink-0">
                                        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/60 dark:bg-white/10 flex items-center justify-center">
                                            <span className="text-xl sm:text-2xl">{platform.logo}</span>
                                        </div>
                                    </div>

                                    {/* Content */}
                                    <div className="flex-1 min-w-0">
                                        {/* Platform Name - Medium weight */}
                                        <h3 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-gray-100 mb-1">
                                            {platform.name}
                                        </h3>

                                        {/* Status/Count */}
                                        <div className="text-sm sm:text-base font-medium text-gray-600 dark:text-gray-400">
                                            {isComplete
                                                ? `${progress.resultsCount} ${t('results.resultsFound', 'results found')}`
                                                : isSearching
                                                    ? t('results.searchingAllPlatforms', 'Searching...')
                                                    : t('results.status.waiting', 'Waiting...')}
                                        </div>
                                    </div>
                                </div>

                                {/* Status Icon - Smaller and subtle */}
                                <div className="flex-shrink-0 ms-3">
                                    {isSearching && (
                                        <Loader2
                                            className="w-5 h-5 sm:w-6 sm:h-6 text-blue-500 dark:text-blue-400 animate-spin"
                                            aria-hidden="true"
                                        />
                                    )}
                                    {isComplete && (
                                        <CheckCircle
                                            className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-500 dark:text-emerald-400"
                                            aria-hidden="true"
                                            strokeWidth={2}
                                        />
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}

                {/* TODO: Re-enable when Made-in-China is active */}
                {/* <div className="...">Made-in-China progress card</div> */}

                {/* TODO: Re-enable when AliExpress is active */}
                {/* <div className="...">AliExpress progress card</div> */}

                {/* TODO: Re-enable when Temu is active */}
                {/* <div className="...">Temu progress card</div> */}
            </div>
        </div>
    );
}
