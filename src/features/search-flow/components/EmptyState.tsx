import React from 'react';
import { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
    icon: LucideIcon;
    title: string;
    message: string;
    actionLabel?: string;
    onAction?: () => void;
}

export default function EmptyState({
    icon: Icon,
    title,
    message,
    actionLabel,
    onAction
}: EmptyStateProps) {
    return (
        <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <Icon className="mx-auto w-20 h-20 text-gray-400 mb-6" />
            <h2 className="text-2xl font-bold text-gray-800 mb-3">{title}</h2>
            <p className="text-lg text-gray-600 mb-6">{message}</p>
            {actionLabel && onAction && (
                <button
                    onClick={onAction}
                    className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-8 py-3 rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl font-semibold text-lg"
                >
                    {actionLabel}
                </button>
            )}
        </div>
    );
}
