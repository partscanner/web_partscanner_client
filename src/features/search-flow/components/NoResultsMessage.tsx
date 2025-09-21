import React from 'react';
import { useTranslation } from 'react-i18next';
import { Search as SearchIcon } from 'lucide-react';

interface NoResultsMessageProps {
    onBackToSearch: () => void;
}

export default function NoResultsMessage({ onBackToSearch }: NoResultsMessageProps) {
    const { t } = useTranslation();

    return (
        <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <SearchIcon className="mx-auto w-20 h-20 text-gray-400 mb-6" />
            <h3 className="text-2xl font-bold text-gray-800 mb-3">{t('results.noResultsTitle')}</h3>
            <p className="text-lg text-gray-600 mb-6">{t('results.noResultsMessage')}</p>
            <button
                onClick={onBackToSearch}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-8 py-3 rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl font-semibold text-lg"
            >
                {t('results.backToSearch')}
            </button>
        </div>
    );
}
