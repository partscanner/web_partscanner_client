/**
 * PlateTag Component - Renders Israeli license plate nicely
 * 
 * Displays license number in a styled plate format.
 * UI-only component, no business logic.
 */

import { useTranslation } from 'react-i18next';

interface PlateTagProps {
  /** License number as string from VehicleDTO */
  licenseNumber: string;
  /** Optional size variant */
  size?: 'sm' | 'md' | 'lg';
}

export default function PlateTag({ licenseNumber, size = 'md' }: PlateTagProps) {
  const { t } = useTranslation();

  const sizeClasses = {
    sm: 'px-2 py-1 text-sm',
    md: 'px-3 py-2 text-base', 
    lg: 'px-4 py-3 text-lg'
  };

  const textSizes = {
    sm: 'text-sm',
    md: 'text-base font-semibold',
    lg: 'text-lg font-bold'
  };

  return (
    <div className={`
      inline-flex items-center justify-center
      bg-gradient-to-b from-white to-gray-50
      border-2 border-gray-300 rounded-lg shadow-md
      font-mono tracking-wider
      ${sizeClasses[size]}
    `}>
      <span className={`text-gray-800 ${textSizes[size]}`}>
        {licenseNumber}
      </span>
    </div>
  );
}
