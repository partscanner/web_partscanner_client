import React, { useCallback } from 'react';
import { ExternalLink, ShoppingCart } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { MarketplaceItem } from '../../../services/platform-search/types';
import { decodeHtmlEntities, getFallbackImage, trackProductClick } from '../../../utils/htmlDecode';

/**
 * Returns platform-specific badge styling and display name for visual identification
 */
const getPlatformInfo = (source: string) => {
  const platformMap: Record<string, { name: string, style: string }> = {
    amazon: { name: 'Amazon', style: 'bg-orange-500 text-white' },
    ebay: { name: 'eBay', style: 'bg-blue-500 text-white' },
    temu: { name: 'Temu', style: 'bg-green-500 text-white' },
    aliexpress: { name: 'AliExpress', style: 'bg-red-500 text-white' },
    madeinchina: { name: 'Made-in-China', style: 'bg-yellow-600 text-white' }
  };

  return platformMap[source.toLowerCase()] || { name: source, style: 'bg-gray-500 text-white' };
};

interface ResultCardProps {
  item: MarketplaceItem;
  reqId: string; // Required for analytics
  onInstallationClick?: () => void;
}

/**
 * Product result card component for marketplace items
 * Renders marketplace items exactly as returned by backend
 * Features analytics tracking, HTML entity decoding, and proper URL navigation
 */
function ResultCard({ item, reqId, onInstallationClick }: ResultCardProps) {
  const { t } = useTranslation();
  const platformInfo = getPlatformInfo(item.source);

  // Decode HTML entities in title and get safe image
  const decodedTitle = decodeHtmlEntities(item.title);
  const decodedTitleHebrew = item.titleHebrew ? decodeHtmlEntities(item.titleHebrew) : null;
  const safeImageUrl = item.image || getFallbackImage(item.source);

  // Format price with proper ILS handling
  const formatPrice = () => {
    if (item.priceILS !== undefined) {
      return `₪ ${item.priceILS.toFixed(2)}`;
    }
    return item.price;
  };

  const formatCurrency = () => {
    if (item.priceILS !== undefined) {
      return '₪';
    }
    return item.currency;
  };

  // Memoize click handlers
  const handleCardClick = useCallback(() => {
    // Track analytics and open product URL
    trackProductClick({
      reqId,
      source: item.source,
      id: item.id,
      url: item.url,
      action: 'card_click'
    });

    window.open(item.url, '_blank', 'noopener,noreferrer');
  }, [item, reqId]);

  const handleInstallationClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card click

    trackProductClick({
      reqId,
      source: item.source,
      id: item.id,
      url: item.url,
      action: 'installation_click'
    });

    onInstallationClick?.();
  }, [item, reqId, onInstallationClick]);

  return (
    <article
      className="group bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:scale-[1.02] transition-all duration-300 ease-out flex flex-col h-full cursor-pointer"
      onClick={handleCardClick}
      aria-label={`${decodedTitleHebrew || decodedTitle} - ${platformInfo.name}`}
    >
      {/* Product image with platform badge */}
      <div className="relative overflow-hidden flex-shrink-0">
        <img
          src={safeImageUrl}
          alt={decodedTitleHebrew || decodedTitle}
          className="w-full h-48 sm:h-52 lg:h-56 object-cover group-hover:scale-105 transition-transform duration-300 ease-out"
          loading="lazy"
          onError={(e) => {
            // Fallback to safe image on error
            (e.target as HTMLImageElement).src = getFallbackImage(item.source);
          }}
        />

        {/* Platform identification badge */}
        <div className="absolute top-3 right-3">
          <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-bold shadow-lg ${platformInfo.style}`}>
            {platformInfo.name}
          </span>
        </div>

        {/* Item ID badge (for debugging if available) */}
        {/* {item.id && process.env.NODE_ENV === 'development' && (
          <div className="absolute bottom-3 left-3">
            <span className="inline-flex px-2 py-1 rounded-md text-xs bg-black bg-opacity-50 text-white font-mono">
              ID: {item.id}
            </span>
          </div>
        )} */}
      </div>

      {/* Card content */}
      <div className="p-4 sm:p-5 flex flex-col flex-grow">
        {/* Product title with proper decoding and Hebrew support */}
        <h3
          className={`text-base sm:text-lg font-bold text-gray-900 leading-tight line-clamp-2 group-hover:text-blue-600 transition-colors mb-3 ${decodedTitleHebrew ? 'text-right' : ''
            }`}
          dir={decodedTitleHebrew ? 'rtl' : 'ltr'}
        >
          {decodedTitleHebrew || decodedTitle}
        </h3>

        {/* Price display with proper ILS formatting */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-3 sm:p-4 mb-4">
          <div className="flex items-center justify-between">
            <div className="text-xl sm:text-2xl font-bold text-blue-600">
              {formatPrice()}
            </div>
            <div className="text-xs text-gray-600 uppercase">
              {formatCurrency()}
            </div>
          </div>
        </div>

        {/* Action buttons aligned at bottom using mt-auto */}
        <div className="grid grid-cols-1 gap-3 mt-auto pt-2">
          {/* Installation button (optional) */}
          {onInstallationClick && (
            <button
              onClick={handleInstallationClick}
              className="w-full bg-gradient-to-r from-emerald-600 to-emerald-700 text-white py-2.5 sm:py-3 rounded-xl font-bold hover:from-emerald-700 hover:to-emerald-800 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 text-sm sm:text-base"
              aria-label={`${t('results.actions.installation')} - ${decodedTitleHebrew || decodedTitle}`}
            >
              {t('results.actions.installation')}
            </button>
          )}

          {/* Go to product button - uses the whole card click now */}
          <div className="flex items-center justify-center gap-2 text-gray-600 text-sm">
            <ShoppingCart className="w-4 h-4" />
            <span>{t('results.actions.clickToOpen', 'Click to open product')}</span>
            <ExternalLink className="w-4 h-4" />
          </div>
        </div>
      </div>
    </article>
  );
}

// Memoize the component to prevent unnecessary re-renders when props haven't changed
export default React.memo(ResultCard, (prevProps, nextProps) => {
  // Custom comparison function for marketplace items
  return (
    prevProps.item.title === nextProps.item.title &&
    prevProps.item.price === nextProps.item.price &&
    prevProps.item.source === nextProps.item.source &&
    prevProps.item.url === nextProps.item.url &&
    prevProps.item.id === nextProps.item.id &&
    prevProps.reqId === nextProps.reqId &&
    prevProps.onInstallationClick === nextProps.onInstallationClick
  );
});
