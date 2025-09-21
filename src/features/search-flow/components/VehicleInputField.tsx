import React from 'react';
import { Car, CheckCircle, AlertCircle } from 'lucide-react';
import { VehicleValidation } from '../context/searchTypes';

interface VehicleInputFieldProps {
    value: string;
    placeholder: string;
    validation: VehicleValidation | null;
    onChange: (value: string) => void;
    onSubmit: () => void;
}

export default function VehicleInputField({
    value,
    placeholder,
    validation,
    onChange,
    onSubmit
}: VehicleInputFieldProps) {
    const getBorderClass = () => {
        if (validation?.isValid === false) return 'border-red-300 focus:border-red-500';
        if (validation?.isValid === true) return 'border-green-300 focus:border-green-500';
        return 'border-gray-200 focus:border-blue-500';
    };

    const inputId = 'vehicle-number-input'
    const helpTextId = validation ? 'vehicle-validation-message' : undefined
    const hasError = validation?.isValid === false

    return (
        <div className="space-y-4">
            <div className="relative">
                <label htmlFor={inputId} className="sr-only">
                    מספר רכב
                </label>
                <input
                    id={inputId}
                    type="text"
                    placeholder={placeholder}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && onSubmit()}
                    className={`w-full px-6 py-4 text-lg border-2 rounded-xl focus:ring-2 focus:ring-blue-200 outline-none transition-all ${getBorderClass()}`}
                    aria-describedby={helpTextId}
                    aria-invalid={hasError}
                    aria-required="true"
                    autoComplete="off"
                    spellCheck="false"
                />
                <Car
                    className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-6 h-6"
                    aria-hidden="true"
                />
                {validation && (
                    <div
                        className="absolute left-12 top-1/2 transform -translate-y-1/2"
                        aria-hidden="true"
                    >
                        {validation.isValid ? (
                            <CheckCircle
                                className="w-5 h-5 text-green-500"
                                aria-label="מספר רכב תקין"
                            />
                        ) : (
                            <AlertCircle
                                className="w-5 h-5 text-red-500"
                                aria-label="מספר רכב לא תקין"
                            />
                        )}
                    </div>
                )}
            </div>
            {validation && (
                <div
                    id={helpTextId}
                    className={`text-sm ${validation.isValid ? 'text-green-600' : 'text-red-600'}`}
                    role={hasError ? 'alert' : 'status'}
                    aria-live={hasError ? 'assertive' : 'polite'}
                >
                    {validation.message}
                </div>
            )}
        </div>
    );
}
