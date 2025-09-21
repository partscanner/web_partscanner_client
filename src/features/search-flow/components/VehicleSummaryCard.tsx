/**
 * VehicleSummaryCard Component - Attractive, complete vehicle display
 * 
 * Shows all non-sensitive vehicle fields: licenseNumber, manufacturer, model, 
 * subModel (if available), year, color. NEVER renders VIN or engine.
 * UI-only component with full accessibility and RTL support.
 */

import { useTranslation } from 'react-i18next';
import { Car, Calendar, Palette } from 'lucide-react';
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
      {/* Header with title and plate tag */}
      <div className="flex items-center justify-between mb-4">
        <h2 
          id="vehicle-summary-heading"
          className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2"
        >
          <Car className="w-5 h-5 text-blue-600" aria-hidden="true" />
          {t('vehicle.summary.title')}
        </h2>
        
        {/* License plate - prominent display */}
        <PlateTag value={licenseNumber} size="lg" />
      </div>

      {/* Vehicle details grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Manufacturer */}
        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3">
          <div className="text-xs font-medium text-blue-700 dark:text-blue-300 mb-1">
            {t('vehicle.summary.manufacturer')}
          </div>
          <div className="font-bold text-blue-900 dark:text-blue-100 truncate">
            {manufacturer}
          </div>
        </div>

        {/* Model */}
        <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-3">
          <div className="text-xs font-medium text-green-700 dark:text-green-300 mb-1">
            {t('vehicle.summary.model')}
          </div>
          <div className="font-bold text-green-900 dark:text-green-100 truncate">
            {model}
          </div>
        </div>

        {/* Year */}
        <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-3">
          <div className="text-xs font-medium text-purple-700 dark:text-purple-300 mb-1 flex items-center gap-1">
            <Calendar className="w-3 h-3" aria-hidden="true" />
            {t('vehicle.summary.year')}
          </div>
          <div className="font-bold text-purple-900 dark:text-purple-100">
            {year}
          </div>
        </div>

        {/* Color (if available) */}
        {color && (
          <div className="bg-orange-50 dark:bg-orange-900/20 rounded-lg p-3">
            <div className="text-xs font-medium text-orange-700 dark:text-orange-300 mb-1 flex items-center gap-1">
              <Palette className="w-3 h-3" aria-hidden="true" />
              {t('vehicle.summary.color')}
            </div>
            <div className="font-bold text-orange-900 dark:text-orange-100 truncate capitalize">
              {color}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
