import React, { useState } from 'react';
import { Star, Phone, MapPin, Clock, Shield, ExternalLink, ChevronLeft, ChevronRight } from 'lucide-react';
import { PlatformSearchResult } from '../services/platformSearchService';

interface SearchResultCardProps {
  result: PlatformSearchResult;
}

export const SearchResultCard: React.FC<SearchResultCardProps> = ({ result }) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [imageError, setImageError] = useState(false);
  
  // רשימת כל התמונות הזמינות
  const allImages = [result.image, ...(result.additionalImages || [])].filter(Boolean);
  const hasMultipleImages = allImages.length > 1;

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % allImages.length);
    setImageError(false);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + allImages.length) % allImages.length);
    setImageError(false);
  };

  const handleImageError = () => {
    setImageError(true);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('he-IL', {
      style: 'currency',
      currency: 'ILS'
    }).format(price);
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${
          i < Math.floor(rating) 
            ? 'text-yellow-400 fill-current' 
            : 'text-gray-300'
        }`}
      />
    ));
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-all">
      {/* תמונת החלק עם גלריה */}
      <div className="relative mb-4">
        <div className="relative overflow-hidden rounded-lg">
          {!imageError ? (
            <img
              src={allImages[currentImageIndex]}
              alt={result.title}
              className="w-full h-48 object-cover rounded-lg"
              onError={handleImageError}
            />
          ) : (
            <div className="w-full h-48 bg-gray-200 rounded-lg flex items-center justify-center">
              <span className="text-gray-500">תמונה לא זמינה</span>
            </div>
          )}
          
          {/* כפתורי ניווט בגלריה */}
          {hasMultipleImages && !imageError && (
            <>
              <button
                onClick={prevImage}
                className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-1 rounded-full hover:bg-opacity-70 transition-all"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={nextImage}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-1 rounded-full hover:bg-opacity-70 transition-all"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              
              {/* אינדיקטורים */}
              <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 flex space-x-1">
                {allImages.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setCurrentImageIndex(index);
                      setImageError(false);
                    }}
                    className={`w-2 h-2 rounded-full transition-all ${
                      index === currentImageIndex 
                        ? 'bg-white' 
                        : 'bg-white bg-opacity-50'
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
        
        {/* תג הפלטפורמה */}
        <div className="absolute top-2 right-2 bg-blue-600 text-white px-2 py-1 rounded-md text-xs font-medium">
          {result.platform}
        </div>
        
        {/* תג הנחה */}
        {result.discount && (
          <div className="absolute top-2 left-2 bg-red-500 text-white px-2 py-1 rounded-md text-xs font-bold">
            -{result.discount}%
          </div>
        )}
      </div>

      {/* פרטי החלק */}
      <div className="space-y-3">
        <h3 className="font-semibold text-lg text-gray-900 line-clamp-2">
          {result.title}
        </h3>
        
        <p className="text-sm text-gray-600 line-clamp-2">
          {result.description}
        </p>
        
        {/* מספרי חלק */}
        <div className="space-y-1">
          <div className="text-xs text-gray-500">
            מק"ט פלטפורמה: {result.partNumber}
          </div>
          {result.additionalInfo?.oemPartNumber && (
            <div className="text-xs text-blue-600 font-medium bg-blue-50 px-2 py-1 rounded">
              מק"ט OEM: {result.additionalInfo.oemPartNumber}
              {result.additionalInfo?.oemConfidence && (
                <span className="text-xs text-blue-500 mr-1">
                  (ביטחון: {result.additionalInfo.oemConfidence}%)
                </span>
              )}
            </div>
          )}
        </div>

        {/* דירוג */}
        <div className="flex items-center space-x-2">
          <div className="flex space-x-1">
            {renderStars(result.rating)}
          </div>
          <span className="text-sm text-gray-600">
            ({result.rating.toFixed(1)})
          </span>
        </div>

        {/* מחיר */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-2xl font-bold text-blue-600">
              {formatPrice(result.price)}
            </span>
            {result.originalPrice && result.originalPrice > result.price && (
              <span className="text-sm text-gray-500 line-through">
                {formatPrice(result.originalPrice)}
              </span>
            )}
          </div>
          
          {/* סטטוס זמינות */}
          <div className={`px-2 py-1 rounded-full text-xs font-medium ${
            result.inStock 
              ? 'bg-green-100 text-green-800' 
              : 'bg-red-100 text-red-800'
          }`}>
            {result.availability}
          </div>
        </div>

        {/* פרטים נוספים */}
        <div className="grid grid-cols-2 gap-2 text-xs text-gray-600">
          <div className="flex items-center space-x-1">
            <MapPin className="w-3 h-3" />
            <span>{result.location}</span>
          </div>
          <div className="flex items-center space-x-1">
            <Clock className="w-3 h-3" />
            <span>{result.deliveryTime}</span>
          </div>
          <div className="flex items-center space-x-1">
            <Shield className="w-3 h-3" />
            <span>אחריות {result.warrantyMonths} חודשים</span>
          </div>
          <div className="flex items-center space-x-1">
            <span className="font-medium">{result.condition}</span>
          </div>
        </div>

        {/* פרטי ספק */}
        <div className="border-t pt-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-medium text-gray-900">{result.supplierName}</span>
            <a
              href={`tel:${result.supplierPhone}`}
              className="flex items-center space-x-1 text-blue-600 hover:text-blue-800 transition-colors"
            >
              <Phone className="w-4 h-4" />
              <span className="text-sm">{result.supplierPhone}</span>
            </a>
          </div>
        </div>

        {/* כפתורי פעולה */}
        <div className="space-y-2 pt-4">
          {/* כפתור צפייה באתר */}
          <a
            href={result.url}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full bg-gray-100 text-gray-700 py-2 px-4 rounded-lg font-medium hover:bg-gray-200 transition-colors flex items-center justify-center space-x-2"
          >
            <ExternalLink className="w-4 h-4" />
            <span>צפה באתר {result.platform}</span>
          </a>
        </div>
      </div>
    </div>
  );
};