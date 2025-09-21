import React from 'react';
import { useTranslation } from 'react-i18next';
import { VehicleInfo } from '../../../services/vehicleApiService';
import { VehicleApiService } from '../../../services/vehicleApiService';

interface VehicleInfoDisplayProps {
    vehicleInfo: VehicleInfo;
}

export default function VehicleInfoDisplay({ vehicleInfo }: VehicleInfoDisplayProps) {
    const { t } = useTranslation();

    return (
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
            <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
                <div className="bg-blue-50 p-3 rounded-lg text-center">
                    <div className="text-sm text-gray-600">{t('vehicle.info.licenseNumber')}</div>
                    <div className="font-semibold">
                        {VehicleApiService.formatLicenseNumber(vehicleInfo.license_number)}
                    </div>
                </div>
                <div className="bg-green-50 p-3 rounded-lg text-center">
                    <div className="text-sm text-gray-600">{t('vehicle.info.manufacturer')}</div>
                    <div className="font-semibold">{vehicleInfo.manufacturer}</div>
                </div>
                <div className="bg-orange-50 p-3 rounded-lg text-center">
                    <div className="text-sm text-gray-600">{t('vehicle.info.model')}</div>
                    <div className="font-semibold">{vehicleInfo.model}</div>
                </div>
                {vehicleInfo.sub_model && (
                    <div className="bg-yellow-50 p-3 rounded-lg text-center">
                        <div className="text-sm text-gray-600">{t('vehicle.info.subModel')}</div>
                        <div className="font-semibold text-sm">{vehicleInfo.sub_model}</div>
                    </div>
                )}
                <div className="bg-purple-50 p-3 rounded-lg text-center">
                    <div className="text-sm text-gray-600">{t('vehicle.info.year')}</div>
                    <div className="font-semibold">{vehicleInfo.year}</div>
                </div>
                {vehicleInfo.chassis_number && (
                    <div className="bg-red-50 p-3 rounded-lg text-center">
                        <div className="text-sm text-gray-600">{t('vehicle.info.chassisNumber')}</div>
                        <div className="font-semibold text-xs">{vehicleInfo.chassis_number}</div>
                    </div>
                )}
            </div>
        </div>
    );
}
