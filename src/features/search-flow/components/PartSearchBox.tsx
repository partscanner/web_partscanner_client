import React from 'react';
import { useTranslation } from 'react-i18next';
import { Search } from 'lucide-react';
import { VehicleInfo } from '../../../services/vehicleApiService';

interface PartSearchBoxProps {
    vehicleInfo: VehicleInfo | null;
    partQuery: string;
    isLoading: boolean;
    onQueryChange: (value: string) => void;
    onSearch: () => void;
}

export default function PartSearchBox({
    vehicleInfo,
    partQuery,
    isLoading,
    onQueryChange,
    onSearch
}: PartSearchBoxProps) {
    const { t } = useTranslation();

    return (
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
            <div className="space-y-6">
                <div className="relative">
                    <input
                        type="text"
                        placeholder={
                            vehicleInfo
                                ? t('parts.selection.searchPlaceholderWithVehicle', {
                                    model: vehicleInfo.model,
                                    subModel: vehicleInfo.sub_model || '',
                                    year: vehicleInfo.year
                                })
                                : t('parts.selection.searchPlaceholderGeneral')
                        }
                        value={partQuery}
                        onChange={(e) => onQueryChange(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && onSearch()}
                        className="w-full px-6 py-4 text-lg border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
                    />
                    <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-6 h-6" />
                </div>

                <button
                    onClick={onSearch}
                    disabled={!partQuery.trim() || isLoading}
                    className="w-full bg-gradient-to-r from-blue-600 to-orange-600 text-white px-8 py-4 rounded-xl font-semibold text-lg hover:from-blue-700 hover:to-orange-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl"
                >
                    {isLoading ? t('parts.selection.searchingButton') : t('parts.selection.searchButton')}
                </button>
            </div>
        </div>
    );
}
