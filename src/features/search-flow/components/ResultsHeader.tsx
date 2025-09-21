import React from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Zap } from 'lucide-react';
import { VehicleInfo } from '../../../services/vehicleApiService';

interface ResultsHeaderProps {
    partQuery: string;
    vehicleInfo: VehicleInfo | null;
    onGoBack: () => void;
    onResetSearch: () => void;
}

export default function ResultsHeader({
    partQuery,
    vehicleInfo,
    onGoBack,
    onResetSearch
}: ResultsHeaderProps) {
    const { t } = useTranslation();

    return (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
            <button
                onClick={onGoBack}
                className="flex items-center text-gray-600 hover:text-gray-800 transition-colors"
            >
                <ArrowRight className="w-5 h-5 ml-1" />
                {t('results.backToSearch')}
            </button>

            <div className="text-center flex-1">
                <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2">
                    {t('results.searchResults')} "{partQuery}"
                </h1>
                {vehicleInfo && (
                    <p className="text-lg text-gray-600">
                        {vehicleInfo.manufacturer} {vehicleInfo.model} ({vehicleInfo.year})
                    </p>
                )}
            </div>

            <button
                onClick={onResetSearch}
                className="flex items-center gap-2 px-4 py-2 text-blue-600 hover:text-blue-700 rounded-xl hover:bg-blue-50 transition-all"
            >
                <Zap className="w-5 h-5" />
                {t('installation.newSearch')}
            </button>
        </div>
    );
}
