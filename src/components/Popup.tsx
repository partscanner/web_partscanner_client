// src/components/Popup.tsx
import React from "react";

interface PopupProps {
  isOpen: boolean;
  title?: string;
  message: string;
  onClose: () => void;
}

const Popup: React.FC<PopupProps> = ({ isOpen, title, message, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-lg shadow-xl p-6 max-w-sm w-full text-center">
        {title && <h2 className="text-lg font-bold text-gray-800 mb-3">{title}</h2>}
        <p className="text-gray-700 mb-6">{message}</p>
        <button
          onClick={onClose}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          סגור
        </button>
      </div>
    </div>
  );
};

export default Popup;
