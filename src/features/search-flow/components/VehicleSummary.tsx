/**
 * VehicleSummary Component - Compact vehicle header for Part Selection
 * 
 * Displays license number prominently with make/model/year.
 * UI-only component using VehicleDTO type.
 */

import { useTranslation } from 'react-i18next';
import { Car } from 'lucide-react';
import { VehicleDTO } from '../../../services/gov/types';
import PlateTag from './PlateTag';

interface VehicleSummaryProps {
  /** Vehicle data from GOV API (VehicleDTO) */
  vehicleInfo: VehicleDTO;
}

export default function VehicleSummary({ vehicleInfo }: VehicleSummaryProps) {
  const { t } = useTranslation();

  return (
    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 mb-6 border border-blue-200">
      <div className="flex items-center justify-between">
        {/* Left: Vehicle icon and label */}
        <div className="flex items-center gap-3">
          <div className="bg-blue-100 p-2 rounded-lg">
            <Car className="w-5 h-5 text-blue-600" />
          </div>
          <span className="text-sm font-medium text-blue-800">
            {t('flow.partSelection.vehicle.label')}
          </span>
        </div>

        {/* Right: License plate tag */}
        <PlateTag licenseNumber={vehicleInfo.licenseNumber} size="md" />
      </div>

      {/* Vehicle details row */}
      <div className="mt-4 flex flex-wrap items-center gap-4 text-gray-700">
        {/* Manufacturer & Model */}
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold">
            {t('flow.partSelection.model', {
              manufacturer: vehicleInfo.manufacturer,
              model: vehicleInfo.model
            })}
          </span>
        </div>

        {/* Separator */}
        <span className="text-gray-400">•</span>

        {/* Year */}
        <div className="text-md font-medium">
          {t('flow.partSelection.year', { year: vehicleInfo.year })}
        </div>

        {/* Color (if available) */}
        {vehicleInfo.color && (
          <>
            <span className="text-gray-400">•</span>
            <div className="text-sm text-gray-600 capitalize">
              {vehicleInfo.color}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
