/**
 * OEM Optional Notice Component
 * 
 * Displays a subtle, non-blocking info banner when OEM extraction
 * didn't return a partNumber but search proceeded with fallback.
 */

import { useTranslation } from 'react-i18next';
import { Info } from 'lucide-react';

interface OemOptionalNoticeProps {
    /** Whether to show the notice (when oemOptional is true) */
    show: boolean;
}

export default function OemOptionalNotice({ show }: OemOptionalNoticeProps) {
    const { t } = useTranslation();

    if (!show) {
        return null;
    }

    return (
        <div className="bg-blue-50 border-l-4 border-blue-400 p-4 mb-6 rounded-r-lg">
            <div className="flex">
                <div className="flex-shrink-0">
                    <Info className="h-5 w-5 text-blue-400" aria-hidden="true" />
                </div>
                <div className="ml-3">
                    <div className="text-sm text-blue-800">
                        <p className="font-medium mb-1">
                            {t('results.oem.optionalNotice')}
                        </p>
                        <p className="text-blue-600">
                            {t('results.oem.tryDifferentQuery')}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
