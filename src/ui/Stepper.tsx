import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useSearchContext } from '../features/search-flow/context/SearchProvider';

export const Stepper: React.FC = () => {
  const { state } = useSearchContext();
  const { t } = useTranslation();

  const isOn = (step: 'VEHICLE_INPUT' | 'PART_SELECTION' | 'RESULTS' | 'INSTALLATION') => {
    const order = ['VEHICLE_INPUT', 'PART_SELECTION', 'RESULTS', 'INSTALLATION'] as const;
    return order.indexOf(state.currentStep as any) >= order.indexOf(step as any);
  };

  const Dot = ({ n, label, active, isCompleted }: { n: number; label: string; active: boolean; isCompleted: boolean }) => (
    <div
      className={`flex items-center space-x-2 space-x-reverse ${active ? 'text-blue-600' : 'text-gray-400'}`}
      role="listitem"
    >
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center ${active ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
        aria-label={`שלב ${n}: ${label}${isCompleted ? ' - הושלם' : active ? ' - פעיל' : ' - ממתין'}`}
      >
        {n}
      </div>
      <span className="font-medium" aria-hidden="true">{label}</span>
    </div>
  );

  const getCurrentStepNumber = () => {
    const order = ['VEHICLE_INPUT', 'PART_SELECTION', 'RESULTS', 'INSTALLATION'] as const;
    return order.indexOf(state.currentStep as any) + 1;
  };

  const isCompleted = (step: 'VEHICLE_INPUT' | 'PART_SELECTION' | 'RESULTS' | 'INSTALLATION') => {
    const order = ['VEHICLE_INPUT', 'PART_SELECTION', 'RESULTS', 'INSTALLATION'] as const;
    return order.indexOf(state.currentStep as any) > order.indexOf(step as any);
  };

  return (
    <nav
      className="hidden md:flex items-center space-x-4 space-x-reverse"
      role="list"
      aria-label={t('flow.progress.step', { current: getCurrentStepNumber(), total: 4 })}
    >
      <Dot n={1} label={t('flow.steps.vehicleInput')} active={isOn('VEHICLE_INPUT')} isCompleted={isCompleted('VEHICLE_INPUT')} />
      <ArrowLeft className="w-4 h-4 text-gray-400" aria-hidden="true" />
      <Dot n={2} label={t('flow.steps.partSelection')} active={isOn('PART_SELECTION')} isCompleted={isCompleted('PART_SELECTION')} />
      <ArrowLeft className="w-4 h-4 text-gray-400" aria-hidden="true" />
      <Dot n={3} label={t('flow.steps.results')} active={isOn('RESULTS')} isCompleted={isCompleted('RESULTS')} />
      <ArrowLeft className="w-4 h-4 text-gray-400" aria-hidden="true" />
      <Dot n={4} label={t('flow.steps.installation')} active={isOn('INSTALLATION')} isCompleted={isCompleted('INSTALLATION')} />
    </nav>
  );
};
