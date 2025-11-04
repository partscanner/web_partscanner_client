import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { PlatformSearchService } from '../../../services/platformSearchService';
import { VehicleApiService } from '../../../services/vehicleApiService';
import { Car, Fuel, Calendar, Hash } from 'lucide-react';

export default function VehicleHeroCard({ vehicleInfo }: { vehicleInfo: any }) {
  const { t, i18n } = useTranslation();

  if (!vehicleInfo) return null;

  const plate = VehicleApiService.formatLicenseNumber(vehicleInfo.license_number);

  // Memoize labels to avoid unnecessary re-computation
  const labels = useMemo(() => ({
    badge: t('vehicle.summary.title'),
    colorLabel: t('vehicle.info.color'),
    manufacturerLabel: t('vehicle.info.manufacturer'),
    modelLabel: t('vehicle.info.model'),
    yearLabel: t('vehicle.info.year'),
    fuelLabel: t('vehicle.info.fuelType')
  }), [i18n.language, t]);

  return (
    <section
      className="
        relative overflow-hidden rounded-3xl border border-blue-100
        bg-gradient-to-l from-blue-50 to-white
        shadow-sm
      "
    >
      {/* fondo decorativo */}
      <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-blue-200/30 blur-3xl" />
      <div className="pointer-events-none absolute -left-24 -bottom-24 h-64 w-64 rounded-full bg-orange-200/25 blur-3xl" />

      <div className="flex flex-col md:flex-row items-stretch">
        {/* Imagen */}
        <div className="md:w-[46%] relative">
          <img
            src={PlatformSearchService.getVehicleImageForDisplay(vehicleInfo)}
            alt={`${vehicleInfo.manufacturer} ${vehicleInfo.model}`}
            className="h-60 md:h-[260px] w-full object-cover md:rounded-s-3xl rounded-t-3xl"
          />
          {/* placa */}
          <div
            className="
              absolute bottom-3 right-3
              rounded-md bg-yellow-300 px-3 py-1 text-sm font-mono tracking-widest
              shadow ring-1 ring-black/10
            "
            dir="ltr"
          >
            {plate}
          </div>
        </div>

        {/* Vehicle Details */}
        <div className="md:w-[54%] p-5 md:p-7 flex flex-col justify-between">
          <div className="flex items-center gap-2 mb-2">
            <span className="inline-flex items-center rounded-full bg-blue-600 text-white px-3 py-1 text-xs font-semibold shadow">
              {labels.badge}
            </span>
            {vehicleInfo.sub_model && (
              <span className="inline-flex items-center rounded-full bg-white text-blue-700 px-3 py-1 text-xs font-semibold border border-blue-200">
                {vehicleInfo.sub_model}
              </span>
            )}
          </div>

          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
              {vehicleInfo.manufacturer}{' '}
              <span className="text-blue-700">{vehicleInfo.model}</span>{' '}
              <span className="text-gray-500">({vehicleInfo.year})</span>
            </h2>
            {vehicleInfo.color && (
              <p className="mt-1 text-sm text-gray-600">
                {vehicleInfo.color}
              </p>
            )}
          </div>

          <dl
            className="
              mt-4 grid grid-cols-2 md:grid-cols-4 gap-3
              text-sm text-gray-700
            "
          >
            <div className="flex items-center gap-2 bg-white/70 backdrop-blur rounded-lg px-3 py-2 border border-gray-100">
              <Car className="w-4 h-4 text-blue-600" aria-hidden="true" />
              <div>
                <dt className="text-xs text-gray-500">{labels.manufacturerLabel}</dt>
                <dd className="font-medium">{vehicleInfo.manufacturer}</dd>
              </div>
            </div>

            <div className="flex items-center gap-2 bg-white/70 backdrop-blur rounded-lg px-3 py-2 border border-gray-100">
              <Hash className="w-4 h-4 text-blue-600" aria-hidden="true" />
              <div>
                <dt className="text-xs text-gray-500">{labels.modelLabel}</dt>
                <dd className="font-medium">{vehicleInfo.model}</dd>
              </div>
            </div>

            <div className="flex items-center gap-2 bg-white/70 backdrop-blur rounded-lg px-3 py-2 border border-gray-100">
              <Calendar className="w-4 h-4 text-blue-600" aria-hidden="true" />
              <div>
                <dt className="text-xs text-gray-500">{labels.yearLabel}</dt>
                <dd className="font-medium">{vehicleInfo.year}</dd>
              </div>
            </div>

            {vehicleInfo.fuel_type && (
              <div className="flex items-center gap-2 bg-white/70 backdrop-blur rounded-lg px-3 py-2 border border-gray-100">
                <Fuel className="w-4 h-4 text-blue-600" aria-hidden="true" />
                <div>
                  <dt className="text-xs text-gray-500">{labels.fuelLabel}</dt>
                  <dd className="font-medium">{vehicleInfo.fuel_type}</dd>
                </div>
              </div>
            )}
          </dl>
        </div>
      </div>
    </section>
  );
}
