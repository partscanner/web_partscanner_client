import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useSearchContext } from '../features/search-flow/context/SearchProvider';

export const Stepper: React.FC = () => {
  const { state } = useSearchContext();

  const isOn = (step: 'VEHICLE_INPUT'|'PART_SELECTION'|'RESULTS'|'INSTALLATION') => {
    const order = ['VEHICLE_INPUT','PART_SELECTION','RESULTS','INSTALLATION'] as const;
    return order.indexOf(state.currentStep as any) >= order.indexOf(step as any);
  };

  const Dot = ({ n, label, active }:{ n:number; label:string; active:boolean }) => (
    <div className={`flex items-center space-x-2 space-x-reverse ${active ? 'text-blue-600' : 'text-gray-400'}`}>
      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${active ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>
        {n}
      </div>
      <span className="font-medium">{label}</span>
    </div>
  );

  return (
    <div className="hidden md:flex items-center space-x-4 space-x-reverse">
      <Dot n={1} label="מספר רכב"   active={isOn('VEHICLE_INPUT')} />
      <ArrowLeft className="w-4 h-4 text-gray-400" />
      <Dot n={2} label="בחירת חלק"  active={isOn('PART_SELECTION')} />
      <ArrowLeft className="w-4 h-4 text-gray-400" />
      <Dot n={3} label="תוצאות"     active={isOn('RESULTS')} />
      <ArrowLeft className="w-4 h-4 text-gray-400" />
      <Dot n={4} label="התקנה"      active={isOn('INSTALLATION')} />
    </div>
  );
};
