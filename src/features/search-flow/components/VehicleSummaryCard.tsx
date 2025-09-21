/**
 * VehicleSummaryCard Component - Attractive, complete vehicle display
 * 
 * Shows all non-sensitive vehicle fields: licenseNumber, manufacturer, model, 
 * subModel (if available), year, color. NEVER renders VIN or engine.
 * UI-only component with full accessibility and RTL support.
 */

import { useTranslation } from 'react-i18next';
import { Car, Calendar, Palette, Factory } from 'lucide-react';
import { VehicleDTO } from '../../../services/gov/types';
import PlateTag from './PlateTag';

interface VehicleSummaryCardProps {
    /** Vehicle data from GOV API (VehicleDTO) - NEVER destructure vin/engine */
    vehicle: VehicleDTO;
}

export default function VehicleSummaryCard({ vehicle }: VehicleSummaryCardProps) {
    const { t } = useTranslation();

    // PRIVACY: Only extract safe fields, never vin/engine
    const { licenseNumber, manufacturer, model, year, color } = vehicle;

    return (
        <div
            className="bg-white dark:bg-neutral-900 rounded-2xl shadow-lg border border-gray-200 dark:border-neutral-700 p-5 mb-6"
            role="region"
            aria-labelledby="vehicle-summary-heading"
        >
            {/* Header */}
            <h2
                id="vehicle-summary-heading"
                className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-4"
            >
                <Car className="w-5 h-5 text-blue-600" aria-hidden="true" />
                {t('vehicle.summary.title')}
            </h2>

            {/* Single-row vehicle details with horizontal chips */}
            <ul
                className="flex items-stretch gap-3 overflow-x-auto md:overflow-visible flex-nowrap md:flex-nowrap whitespace-nowrap"
                dir="auto"
            >
                {/* License plate - first item */}
                <li className="shrink-0">
                    <PlateTag value={licenseNumber} size="md" />
                </li>

                {/* Manufacturer */}
                <li className="inline-flex items-center min-w-0 rounded-xl border px-3 py-2 shadow-sm bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
                    <Factory className="shrink-0 w-4 h-4 text-blue-600 dark:text-blue-400 me-2" aria-hidden="true" />
                    <span className="truncate text-sm font-medium text-blue-900 dark:text-blue-100">{manufacturer}</span>
                </li>

                {/* Model */}
                <li className="inline-flex items-center min-w-0 rounded-xl border px-3 py-2 shadow-sm bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800">
                    <Car className="shrink-0 w-4 h-4 text-green-600 dark:text-green-400 me-2" aria-hidden="true" />
                    <span className="truncate text-sm font-medium text-green-900 dark:text-green-100">{model}</span>
                </li>

                {/* Year */}
                <li className="inline-flex items-center min-w-0 rounded-xl border px-3 py-2 shadow-sm bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800">
                    <Calendar className="shrink-0 w-4 h-4 text-purple-600 dark:text-purple-400 me-2" aria-hidden="true" />
                    <span className="truncate text-sm font-medium text-purple-900 dark:text-purple-100">{year}</span>
                </li>

                {/* Color (if available) */}
                {color && (
                    <li className="inline-flex items-center min-w-0 rounded-xl border px-3 py-2 shadow-sm bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800">
                        <Palette className="shrink-0 w-4 h-4 text-orange-600 dark:text-orange-400 me-2" aria-hidden="true" />
                        <span className="truncate text-sm font-medium text-orange-900 dark:text-orange-100 capitalize">{color}</span>
                    </li>
                )}
            </ul>
        </div>
    );
}
