import React from 'react';
import { useTranslation } from 'react-i18next';
import { partCategories } from '../constants/categories';

interface PartCategoriesGridProps {
    selectedCategoryId: string;
    onSelectCategory: (categoryId: string) => void;
}

export default function PartCategoriesGrid({
    selectedCategoryId,
    onSelectCategory
}: PartCategoriesGridProps) {
    const { t, i18n } = useTranslation(); // i18n.language triggers re-render

    return (
        <div className="bg-white rounded-2xl shadow-xl p-8">
            {/* Popular Categories */}
            {/* <div className="mb-8">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">
                    {t('parts.selection.popularCategories')}
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {partCategories.filter(c => c.popular).map(category => (
                        <button
                            key={category.id}
                            onClick={() => onSelectCategory(category.id)}
                            className={`p-4 rounded-xl border-2 transition-all hover:shadow-md ${selectedCategoryId === category.id
                                ? 'border-blue-500 bg-blue-50 text-blue-700'
                                : 'border-gray-200 hover:border-gray-300 text-gray-700'
                                }`}
                        >
                            <div className="text-3xl mb-2">{category.icon}</div>
                            <div className="font-medium">{category.name}</div>
                        </button>
                    ))}
                </div>
            </div> */}

            {/* All Categories */}
            <div className="mb-8">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">
                    {t('parts.selection.allCategories')}
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                    {partCategories.map(category => {
                        const translatedLabel = t(category.nameKey);
                        return (
                            <button
                                key={`${category.id}-${i18n.language}`} // Force re-render on language change
                                onClick={() => onSelectCategory(category.id, translatedLabel)}
                                className={`p-3 rounded-lg border transition-all text-sm ${selectedCategoryId === category.id
                                    ? 'border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
                                    : 'border-gray-200 hover:border-gray-300 text-gray-700 dark:border-gray-700 dark:text-gray-300 dark:hover:border-gray-600'
                                    }`}
                                aria-pressed={selectedCategoryId === category.id}
                            >
                                <span className="me-2" aria-hidden="true">{category.icon}</span>
                                <span>{translatedLabel}</span> {/* Use translated label */}
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
