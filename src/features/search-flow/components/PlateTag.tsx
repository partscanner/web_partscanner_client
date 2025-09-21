/**
 * PlateTag Component - Renders Israeli license plate nicely
 * 
 * Displays license number in a styled plate format.
 * UI-only component, no business logic.
 */

import { useTranslation } from 'react-i18next';

interface PlateTagProps {
  /** License number as string from VehicleDTO */
  value: string;
  /** Optional size variant */
  size?: 'sm' | 'md' | 'lg';
}

export default function PlateTag({ value, size = 'md' }: PlateTagProps) {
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
    <div 
      className={`
        inline-flex items-center justify-center
        bg-gradient-to-b from-amber-100 to-amber-200 
        dark:from-amber-900/40 dark:to-amber-800/40
        border-2 border-amber-300 dark:border-amber-600
        rounded-lg shadow-md
        font-mono tracking-wider
        ${sizeClasses[size]}
      `}
      aria-label={t('vehicle.plate.label')}
      role="img"
    >
      <span className={`text-amber-900 dark:text-amber-100 ${textSizes[size]}`}>
        {value}
      </span>
    </div>
  );
}
