/**
 * MechanicCard Component - Individual mechanic display card
 * 
 * Shows mechanic details with WhatsApp-style contact button.
 * UI-only component that emits onContact callback.
 */

import { useTranslation } from 'react-i18next';
import { MessageCircle, MapPin } from 'lucide-react';
import type { MockMechanic } from './mock/mechanics';
import RatingStars from '../components/RatingStars';

interface MechanicCardProps {
    /** Mechanic data from mock */
    mechanic: MockMechanic;
    /** Callback when contact button is clicked */
    onContact: (mechanic: MockMechanic) => void;
}

export default function MechanicCard({ mechanic, onContact }: MechanicCardProps) {
    const { t } = useTranslation();

    const handleContactClick = () => {
        onContact(mechanic);
    };

    return (
        <div className="bg-white dark:bg-neutral-900 rounded-2xl shadow-lg border border-gray-200 dark:border-neutral-700 p-5">
            {/* Header: Avatar + Name + Rating */}
            <div className="flex items-start gap-4 mb-4">
                <img
                    src={mechanic.avatarUrl}
                    alt={mechanic.name}
                    className="w-16 h-16 rounded-full object-cover border-2 border-gray-200 dark:border-neutral-600 shrink-0"
                />
                <div className="min-w-0 flex-1">
                    <h3 className="font-bold text-lg text-gray-900 dark:text-white truncate">
                        {mechanic.name}
                    </h3>
                    <div className="mt-1">
                        <RatingStars value={mechanic.rating} size={14} />
                    </div>
                </div>
            </div>

            {/* Location Info */}
            <div className="flex items-center gap-2 mb-3 text-gray-600 dark:text-gray-300">
                <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="text-sm">
                    {t('installation.distance', { km: mechanic.distanceKm })} • {t('installation.inCity', { city: mechanic.city })}
                </span>
            </div>

            {/* Services */}
            <div className="mb-4">
                <div className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">
                    {t('installation.services')}
                </div>
                <div className="flex flex-wrap gap-2">
                    {mechanic.services.map((service, index) => (
                        <span key={index} className="inline-block bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 text-xs px-2 py-1 rounded-full">
                            {service}
                        </span>
                    ))}
                </div>
            </div>

            {/* WhatsApp Contact Button */}
            <button
                onClick={handleContactClick}
                className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-3 px-4 rounded-xl transition-colors duration-200 flex items-center justify-center gap-2"
                aria-label={`${t('installation.whatsapp')} - ${mechanic.name}`}
            >
                <MessageCircle className="w-5 h-5" aria-hidden="true" />
                {t('installation.whatsapp')}
            </button>
        </div>
    );
}
