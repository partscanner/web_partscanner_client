// src/components/Popup.tsx
import React from "react";
import { X, AlertTriangle, CheckCircle, Info, AlertCircle } from "lucide-react";

interface PopupProps {
  isOpen: boolean;
  title?: string;
  message: string;
  onClose: () => void;
  type?: 'error' | 'success' | 'warning' | 'info';
}

const Popup: React.FC<PopupProps> = ({
  isOpen,
  title,
  message,
  onClose,
  type = 'error'
}) => {
  if (!isOpen) return null;

  const getIconAndColors = () => {
    switch (type) {
      case 'error':
        return {
          icon: AlertTriangle,
          iconColor: 'text-red-500',
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200',
          buttonColor: 'bg-red-600 hover:bg-red-700'
        };
      case 'success':
        return {
          icon: CheckCircle,
          iconColor: 'text-green-500',
          bgColor: 'bg-green-50',
          borderColor: 'border-green-200',
          buttonColor: 'bg-green-600 hover:bg-green-700'
        };
      case 'warning':
        return {
          icon: AlertCircle,
          iconColor: 'text-yellow-500',
          bgColor: 'bg-yellow-50',
          borderColor: 'border-yellow-200',
          buttonColor: 'bg-yellow-600 hover:bg-yellow-700'
        };
      case 'info':
        return {
          icon: Info,
          iconColor: 'text-blue-500',
          bgColor: 'bg-blue-50',
          borderColor: 'border-blue-200',
          buttonColor: 'bg-blue-600 hover:bg-blue-700'
        };
      default:
        return {
          icon: AlertTriangle,
          iconColor: 'text-red-500',
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200',
          buttonColor: 'bg-red-600 hover:bg-red-700'
        };
    }
  };

  const { icon: Icon, iconColor, bgColor, borderColor, buttonColor } = getIconAndColors();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-60 backdrop-blur-sm">
      <div className={`bg-white rounded-2xl shadow-2xl border-2 ${borderColor} max-w-md w-full mx-4 transform transition-all duration-300 scale-100`}>
        {/* Header */}
        <div className={`${bgColor} px-6 py-4 rounded-t-2xl border-b ${borderColor}`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3 rtl:space-x-reverse">
              <Icon className={`w-6 h-6 ${iconColor}`} />
              <h2 className="text-xl font-bold text-gray-800">
                {title || (type === 'error' ? 'שגיאה' : type === 'success' ? 'הצלחה' : type === 'warning' ? 'אזהרה' : 'מידע')}
              </h2>
            </div>
            <button
              onClick={onClose}
              className="p-1 hover:bg-gray-200 rounded-full transition-colors"
              aria-label="סגור"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 py-6">
          <p className="text-gray-700 text-lg leading-relaxed mb-6 text-center">
            {message}
          </p>

          {/* Action Button */}
          <div className="flex justify-center">
            <button
              onClick={onClose}
              className={`${buttonColor} text-white px-8 py-3 rounded-xl font-semibold text-lg transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-opacity-50 ${type === 'error' ? 'focus:ring-red-300' :
                  type === 'success' ? 'focus:ring-green-300' :
                    type === 'warning' ? 'focus:ring-yellow-300' :
                      'focus:ring-blue-300'
                }`}
            >
              הבנתי
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Popup;
