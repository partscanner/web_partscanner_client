import React from 'react';
import { useTranslation } from 'react-i18next';
import { MapPin, Star, Clock, Settings } from 'lucide-react';
import { InstallationService } from '../context/searchTypes';

interface InstallationCardProps {
    service: InstallationService;
    onSelect: (service: InstallationService) => void;
}

export default function InstallationCard({ service, onSelect }: InstallationCardProps) {
    const { t } = useTranslation();

    return (
        <div className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all p-6 border border-gray-200">
            <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                    <h3 className="text-lg font-bold text-gray-800 mb-1">{service.name}</h3>
                    <div className="flex items-center gap-2 text-gray-600 mb-2">
                        <MapPin className="w-4 h-4" />
                        <span className="text-sm">{service.location}</span>
                    </div>
                </div>
                {service.verified && (
                    <div className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
                        {t('installation.verified')}
                    </div>
                )}
            </div>

            <div className="space-y-3 mb-4">
                <div className="flex items-center gap-2">
                    <Star className="w-4 h-4 text-yellow-500" />
                    <span className="text-sm">
                        {service.rating} ({service.reviews} {t('installation.reviews')})
                    </span>
                </div>

                <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-gray-500" />
                    <span className="text-sm text-gray-600">{service.estimatedTime}</span>
                </div>

                <div className="flex items-center gap-2">
                    <Settings className="w-4 h-4 text-gray-500" />
                    <span className="text-sm text-gray-600">{service.warranty}</span>
                </div>
            </div>

            <div className="flex flex-wrap gap-1 mb-4">
                {service.specialties.map((specialty, index) => (
                    <span
                        key={index}
                        className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded"
                    >
                        {specialty}
                    </span>
                ))}
            </div>

            <div className="flex items-center justify-between">
                <div className="text-lg font-bold text-green-600">
                    ₪{service.price}
                </div>
                <button
                    onClick={() => onSelect(service)}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                >
                    {t('installation.selectService')}
                </button>
            </div>
        </div>
    );
}
