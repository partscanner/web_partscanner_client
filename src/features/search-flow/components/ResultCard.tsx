import React, { useCallback } from 'react';
import { CheckCircle, MapPin, Shield, Truck, ExternalLink, Star } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import RatingStars from './RatingStars';
import type { PlatformSearchResult } from '../../../services/platform-search/types';
import { usePerformanceMonitor } from '../../../hooks/usePerformanceMonitor';

/**
 * Returns platform-specific badge styling for visual identification
 */
const getPlatformBadgeStyle = (platform: string | null | undefined) => {
  if (!platform) return 'bg-gray-500 text-white';

  const platformLower = platform.toLowerCase();
  if (platformLower.includes('amazon')) {
    return 'bg-orange-500 text-white';
  } else if (platformLower.includes('ebay')) {
    return 'bg-blue-500 text-white';
  } else if (platformLower.includes('temu')) {
    return 'bg-green-500 text-white';
  } else if (platformLower.includes('aliexpress')) {
    return 'bg-red-500 text-white';
  } else if (platformLower.includes('madeinchina')) {
    return 'bg-yellow-600 text-white';
  }
  return 'bg-gray-500 text-white';
};

interface ResultCardProps {
  result: PlatformSearchResult;
  onInstallationClick?: () => void;
}

/**
 * Product result card component with enhanced layout and platform identification
 * Features equal height cards, aligned buttons, and responsive design
 * Optimized with React.memo for performance
 */
function ResultCard({ result, onInstallationClick }: ResultCardProps) {
  const { t } = useTranslation();
  
  // Performance monitoring for this component
  usePerformanceMonitor({
    componentName: 'ResultCard',
    threshold: 8, // Stricter threshold for list items
    enabled: process.env.NODE_ENV === 'development'
  })

  // Memoize button click handlers to prevent unnecessary re-renders
  const handleInstallationClick = useCallback(() => {
    onInstallationClick?.()
  }, [onInstallationClick])

  const handleExternalLinkClick = useCallback(() => {
    // ✅ Per requirements: open the product page if link exists
    const productUrl = result.link || result.url;
    if (!productUrl) return;
    
    window.open(productUrl, '_blank', 'noopener,noreferrer');
  }, [result.link, result.url])

  return (
    <article
      className="group bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:scale-[1.02] transition-all duration-300 ease-out flex flex-col h-full"
      aria-label={`מוצר: ${result.title}`}
    >
      {/* Product image with clickable link and overlay badges */}
      <div className="relative overflow-hidden flex-shrink-0">
        <a
          href={result.link || result.url}
          target="_blank"
          rel="noopener noreferrer"
          className="block cursor-pointer"
          aria-label={`צפה במוצר ${result.title} באתר ${result.source}`}
        >
          <img
            src={result.image}
            alt={result.title || 'תמונת מוצר'}
            className="w-full h-48 sm:h-52 lg:h-56 object-cover group-hover:scale-105 transition-transform duration-300 ease-out"
            loading="lazy"
          />
        </a>

        {/* Platform identification badge */}
        <div className="absolute top-3 right-3">
          <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-bold shadow-lg ${getPlatformBadgeStyle(result.platform)}`}>
            {result.platform}
          </span>
        </div>

        {/* Discount indicator */}
        {result.discount && (
          <div className="absolute top-3 left-3">
            <span className="inline-flex px-3 py-1.5 rounded-full text-sm font-bold bg-red-500 text-white shadow-lg">
              -{result.discount}%
            </span>
          </div>
        )}

        {/* Stock availability indicator */}
        {result.inStock && (
          <div className="absolute bottom-3 right-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-emerald-500 text-white shadow-lg">
              <CheckCircle className="w-3.5 h-3.5" /> במלאי
            </span>
          </div>
        )}
      </div>

      {/* Card content with flexible layout for equal heights */}
      <div className="p-4 sm:p-5 lg:p-6 flex flex-col flex-grow">
        {/* Product title with hover effect */}
        <h3 className="text-base sm:text-lg font-bold text-gray-900 leading-tight line-clamp-2 group-hover:text-blue-600 transition-colors mb-2">
          {result.title}
        </h3>

        {/* Product description with text truncation */}
        <p className="text-sm text-gray-600 line-clamp-2 leading-relaxed mb-3">
          {result.description}
        </p>

        {/* Part number and rating display */}
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-md truncate max-w-[120px]">
            מק״ט: {result.partNumber}
          </span>
          <div className="flex items-center gap-1">
            <RatingStars value={Number(result.rating) || 0} />
            <span className="text-xs text-gray-500 ml-1">({(Number(result.rating) || 0).toFixed(1)})</span>
          </div>
        </div>

        {/* Product condition and warranty information */}
        <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
          <Shield className="w-4 h-4 text-blue-500 flex-shrink-0" />
          <span className="font-medium truncate">{result.condition}</span>
          <span className="text-gray-400 flex-shrink-0">•</span>
          <span className="truncate">{result.warrantyMonths} חודשי אחריות</span>
        </div>

        {/* Delivery time and location with responsive layout */}
        <div className="flex items-center justify-between text-sm text-gray-600 mb-4">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <Truck className="w-4 h-4 text-green-500 flex-shrink-0" />
            <span className="truncate">{result.deliveryTime}</span>
          </div>
          <div className="flex items-center gap-2 min-w-0 flex-1 justify-end">
            <MapPin className="w-4 h-4 text-red-500 flex-shrink-0" />
            <span className="truncate">{result.location}</span>
          </div>
        </div>

        {/* Price display with savings calculation */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-3 sm:p-4 mb-4">
          <div className="flex items-end justify-between">
            <div className="flex flex-col min-w-0 flex-1">
              {result.originalPrice && (
                <span className="text-sm text-gray-400 line-through mb-1">
                  ₪{result.originalPrice}
                </span>
              )}
              <div className="text-2xl sm:text-3xl font-bold text-blue-600">
                ₪{Math.round(result.price)}
              </div>
              {result.originalPrice && (
                <span className="text-xs text-green-600 font-medium">
                  חיסכון של ₪{Math.round(result.originalPrice - result.price)}
                </span>
              )}
            </div>
            <div className="text-right flex-shrink-0 ml-2">
              <span
                className={`inline-flex items-center px-2 sm:px-3 py-1.5 rounded-full text-xs font-bold ${result.inStock
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-amber-100 text-amber-800'
                  }`}
              >
                {result.availability}
              </span>
            </div>
          </div>
        </div>

        {/* Supplier information with rating */}
        <div className="bg-gray-50 rounded-xl p-3 sm:p-4 border border-gray-100 mb-4">
          <div className="flex items-center justify-between">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-gray-800 truncate">ספק: {result.supplierName}</p>
              <p className="text-xs text-gray-600 truncate">טלפון: {result.supplierPhone}</p>
            </div>
            <div className="text-right flex-shrink-0 ml-2">
              <div className="flex items-center gap-1 text-yellow-500">
                <Star className="w-4 h-4 fill-current" />
                <span className="text-sm font-medium">{(Number(result.rating) || 0).toFixed(1)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action buttons aligned at bottom using mt-auto */}
        <div className="grid grid-cols-1 gap-3 mt-auto pt-2">
          <button
            onClick={handleInstallationClick}
            className="w-full bg-gradient-to-r from-emerald-600 to-emerald-700 text-white py-2.5 sm:py-3 rounded-xl font-bold hover:from-emerald-700 hover:to-emerald-800 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 text-sm sm:text-base"
            aria-label={`${t('results.actions.installation')} - ${result.title}`}
          >
            {t('results.actions.installation')}
          </button>

          <button
            onClick={handleExternalLinkClick}
            disabled={!result.link && !result.url}
            className="w-full flex items-center justify-center gap-2 bg-gray-100 text-gray-800 py-2.5 sm:py-3 rounded-xl font-medium hover:bg-gray-200 disabled:bg-gray-50 disabled:text-gray-400 disabled:cursor-not-allowed transition-all duration-200 border border-gray-200 hover:border-gray-300 disabled:border-gray-100 text-sm sm:text-base"
            aria-label={`${t('results.actions.openProduct')} - ${result.title}`}
          >
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
            {(result.link || result.url) ? t('results.actions.openProduct') : t('results.product.noLink')}
          </button>
        </div>
      </div>
    </article>
  );
}

// Memoize the component to prevent unnecessary re-renders when props haven't changed
export default React.memo(ResultCard, (prevProps, nextProps) => {
  // Custom comparison function for more granular control
  return (
    prevProps.result.title === nextProps.result.title &&
    prevProps.result.priceValue === nextProps.result.priceValue &&
    prevProps.result.source === nextProps.result.source &&
    prevProps.result.link === nextProps.result.link &&
    prevProps.onInstallationClick === nextProps.onInstallationClick
  )
})
