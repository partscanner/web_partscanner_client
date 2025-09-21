import React from 'react';
import { useTranslation } from 'react-i18next';
import { Loader2 } from 'lucide-react';

export default function LoadingState() {
    const { t } = useTranslation();

    return (
        <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <Loader2 className="animate-spin h-16 w-16 mx-auto mb-6 text-blue-600" />
            <h3 className="text-2xl font-bold text-gray-800 mb-3">{t('results.searchingAllPlatforms')}</h3>
            <p className="text-lg text-gray-600">{t('results.searchingNote')}</p>
        </div>
    );
}
