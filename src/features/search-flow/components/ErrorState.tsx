import React from 'react';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorStateProps {
    title?: string;
    message?: string;
    actionLabel?: string;
    onAction?: () => void;
    onRetry?: () => void;
    showRetry?: boolean;
}

export default function ErrorState({
    title,
    message,
    actionLabel,
    onAction,
    onRetry,
    showRetry = false
}: ErrorStateProps) {
    const { t } = useTranslation();

    const displayTitle = title || t('common.error.title');
    const displayMessage = message || t('common.error.message');
    const retryLabel = t('common.error.retry');

    return (
        <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <div className="flex justify-center mb-6">
                <div className="p-4 bg-red-100 rounded-full">
                    <AlertTriangle className="w-16 h-16 text-red-600" />
                </div>
            </div>

            <h3 className="text-2xl font-bold text-gray-800 mb-3">{displayTitle}</h3>
            <p className="text-lg text-gray-600 mb-8 max-w-md mx-auto">{displayMessage}</p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
                {showRetry && onRetry && (
                    <button
                        onClick={onRetry}
                        className="flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all duration-200 font-semibold"
                    >
                        <RefreshCw className="w-5 h-5" />
                        {retryLabel}
                    </button>
                )}

                {actionLabel && onAction && (
                    <button
                        onClick={onAction}
                        className="px-6 py-3 bg-gray-600 text-white rounded-xl hover:bg-gray-700 transition-all duration-200 font-semibold"
                    >
                        {actionLabel}
                    </button>
                )}
            </div>
        </div>
    );
}
