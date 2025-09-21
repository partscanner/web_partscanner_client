import React from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowRight } from 'lucide-react';
import { PlatformSearchResult } from '../../../services/platform-search/types';

interface InstallationHeaderProps {
    selectedPart: PlatformSearchResult | null;
    onGoBack: () => void;
    onNewSearch: () => void;
}

export default function InstallationHeader({ selectedPart, onGoBack, onNewSearch }: InstallationHeaderProps) {
    const { t } = useTranslation();

    return (
        <div className="flex items-center justify-between mb-8">
            <button
                onClick={onGoBack}
                className="flex items-center text-gray-600 hover:text-gray-800 transition-colors"
            >
                <ArrowRight className="w-5 h-5 ml-1" />
                {t('installation.backToResults')}
            </button>

            <div className="text-center flex-1">
                <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2">
                    {t('installation.title')}
                </h1>
                <p className="text-lg text-gray-600">{t('installation.subtitle')}</p>
                {selectedPart && (
                    <div className="mt-4 bg-blue-50 rounded-lg p-4 inline-block">
                        <p className="text-sm text-blue-800 font-medium">{selectedPart.title}</p>
                    </div>
                )}
            </div>

            <button
                onClick={onNewSearch}
                className="flex items-center gap-2 px-4 py-2 text-blue-600 hover:text-blue-700 rounded-xl hover:bg-blue-50 transition-all"
            >
                {t('installation.newSearch')}
            </button>
        </div>
    );
}
