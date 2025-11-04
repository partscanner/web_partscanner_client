import React, { useCallback } from 'react';
import {
  ExternalLink,
  ShoppingCart,
  Truck,
  CheckCircle2,
  Package,
  RefreshCw,
  Box,
  Wrench,
  Info
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import hebrewOnlyI18n from '../../../i18n/hebrewOnly';
import type { MarketplaceItem } from '../../../services/platform-search/types';
import { decodeHtmlEntities, getFallbackImage, trackProductClick } from '../../../utils/htmlDecode';
import { formatUSD } from '../../../utils/formatUSD';
import '../../../ui/card.css';

/**
 * Returns platform-specific badge styling and display name for visual identification
 */
const getPlatformInfo = (source: string) => {
  const platformMap: Record<string, { name: string, style: string }> = {
    amazon: { name: 'Amazon', style: 'bg-orange-500 text-white' },
    ebay: { name: 'eBay', style: 'bg-blue-500 text-white' },
    // temu: { name: 'Temu', style: 'bg-green-500 text-white' },
    // aliexpress: { name: 'AliExpress', style: 'bg-red-500 text-white' },
    // madeinchina: { name: 'Made-in-China', style: 'bg-yellow-600 text-white' }
  };

  return platformMap[source.toLowerCase()] || { name: source, style: 'bg-gray-500 text-white' };
};

/**
 * Returns color classes for condition chip based on condition value
 * Uses tinted backgrounds with /90 opacity for glass effect
 */
const getConditionColor = (condition: string): string => {
  const normalized = condition.toLowerCase().trim();
  const colorMap: Record<string, string> = {
    new: 'bg-emerald-500/90', // Success/Green tint
    used: 'bg-gray-700/90', // Neutral/Gray tint
    refurbished: 'bg-teal-500/90', // Info/Teal tint
    'open-box': 'bg-amber-500/90', // Warning/Amber tint
    'for-parts': 'bg-red-500/90', // Danger/Red tint
  };

  return colorMap[normalized] || 'bg-gray-600/90';
};

/**
 * Returns icon component for condition chip based on condition value
 */
const getConditionIcon = (condition: string) => {
  const normalized = condition.toLowerCase().trim();
  const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
    new: CheckCircle2,
    used: Package,
    refurbished: RefreshCw,
    'open-box': Box,
    'for-parts': Wrench,
  };

  const IconComponent = iconMap[normalized] || Info;
  return <IconComponent className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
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
  // Use Hebrew-only i18n instance to keep this component in Hebrew always
  const { t } = useTranslation('translation', { i18n: hebrewOnlyI18n });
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


  // Helper function for USD price parsing
  const parseUSD = (raw: unknown) => {
    if (typeof raw === 'number') return Number.isFinite(raw) ? raw : null;
    if (typeof raw === 'string') {
      const n = Number(raw.replace(/[^0-9.\-]/g, ''));
      return Number.isFinite(n) ? n : null;
    }
    return null;
  };

  // Helper function for shipping info computation
  const getShippingInfo = (item: MarketplaceItem) => {
    const primaryText = item.deliveryPhrase ?? null;     // deliveryPhrase is PRIMARY (must be visible)
    const secondaryText = item.shippingStatus ?? null;   // optional, lighter second line
    const priceUSD =
      parseUSD(item.shippingPriceUSD) ??
      parseUSD(item.deliveryPriceUSD) ??
      parseUSD(item.shippingPrice) ??
      parseUSD(item.deliveryPrice);
    return { primaryText, secondaryText, priceUSD };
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
      className="
        cp-card flex h-full flex-col rounded-3xl border border-gray-200 bg-white
        shadow-sm dark:border-neutral-800 dark:bg-neutral-900 cursor-pointer
      "
      onClick={handleCardClick}
      aria-label={`${decodedTitleHebrew || decodedTitle} - ${platformInfo.name}`}
    >
      {/* Image */}
      <div className="relative p-3">
        {/* marketplace badge (top left corner) */}
        <span
          className="
            absolute top-3 start-3 rounded-full bg-blue-600/90 px-2 py-0.5 text-xs
            font-semibold text-white shadow-sm
          "
        >
          {platformInfo.name}
        </span>
        <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl bg-white relative">
          <img
            src={safeImageUrl}
            alt={decodedTitleHebrew || decodedTitle}
            className="h-full w-full object-contain"
            loading="lazy"
            onError={(e) => {
              // Fallback to safe image on error
              (e.target as HTMLImageElement).src = getFallbackImage(item.source);
            }}
          />
          {/* Condition overlay chip - desktop: floats on image, mobile: hidden here (shown below) */}
          {item.condition && (
            <div
              className={`
                hidden sm:flex
                absolute top-4 start-4 z-10
                ${getConditionColor(item.condition)}
                backdrop-blur-sm
                rounded-full
                text-white text-xs font-medium
                px-2.5 py-1
                shadow-medium
                ring-1 ring-white/30
                condition-chip
                motion-safe:animate-[fadeIn_0.15s_ease-out,scaleUp_0.15s_ease-out]
                hover:scale-105
                transition-transform duration-150
                max-w-[120px]
              `}
              title={item.condition}
              aria-label={`Product condition: ${item.condition}`}
              role="status"
            >
              <div className="flex items-center gap-1.5">
                {getConditionIcon(item.condition)}
                <span className="truncate whitespace-nowrap" title={item.condition}>
                  {item.condition}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Condition chip for mobile - below image, above title */}
      {item.condition && (
        <div
          className={`
            flex sm:hidden
            justify-center px-4 pb-2
            condition-chip-mobile
            motion-safe:animate-[fadeIn_0.15s_ease-out]
          `}
        >
          <div
            className={`
              ${getConditionColor(item.condition)}
              backdrop-blur-sm
              rounded-full
              text-white text-xs font-medium
              px-3 py-1.5
              shadow-medium
              ring-1 ring-white/30
              condition-chip
              max-w-full
            `}
            title={item.condition}
            aria-label={`Product condition: ${item.condition}`}
            role="status"
          >
            <div className="flex items-center gap-1.5">
              {getConditionIcon(item.condition)}
              <span className="truncate whitespace-nowrap" title={item.condition}>
                {item.condition}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Content */}
      <div className="flex flex-1 flex-col gap-3 px-4 pb-4">
        {/* Title */}
        <h3
          className="line-clamp-2 text-sm font-semibold leading-5 text-gray-900 dark:text-gray-100"
          dir={decodedTitleHebrew ? 'rtl' : 'ltr'}
          title={decodedTitleHebrew || decodedTitle}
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

        {/* Shipping info - final implementation */}
        {(() => {
          const { primaryText, secondaryText, priceUSD } = getShippingInfo(item);
          if (!primaryText && !secondaryText && priceUSD == null) return null;

          const hasDelivery = Boolean(primaryText);
          const hasStatusOnly = !primaryText && Boolean(secondaryText);
          const hasAnyText = hasDelivery || hasStatusOnly;

          const usdAmount = priceUSD != null
            ? `USD ${formatUSD(priceUSD).replace('$', '')}`
            : null;

          const labelOnlyPrice = !hasAnyText && priceUSD != null;

          return (
            <div className="mt-2">
              <div
                className="
                  flex items-start gap-2 rounded-2xl bg-gray-50 px-3 py-2
                  ring-1 ring-gray-200 shadow-sm dark:bg-neutral-800/70 dark:ring-neutral-700
                "
                dir="auto"
              >
                <Truck className="mt-0.5 h-4 w-4 shrink-0 text-gray-700 dark:text-gray-300" aria-hidden="true" />

                {/* Text column */}
                <div className="min-w-0 flex-1">
                  {labelOnlyPrice ? (
                    <div className="truncate text-sm font-medium text-gray-900 dark:text-gray-100">Shipping</div>
                  ) : hasDelivery ? (
                    <>
                      <div
                        className="truncate text-sm font-medium text-gray-900 dark:text-gray-100"
                        title={primaryText!}
                      >
                        {primaryText}
                      </div>
                      {secondaryText && (
                        <div
                          className="truncate text-xs text-gray-600 dark:text-gray-400"
                          title={secondaryText}
                        >
                          {secondaryText}
                        </div>
                      )}
                    </>
                  ) : (
                    /* STATUS-ONLY: promote status to primary styling */
                    <div
                      className="truncate text-sm font-medium text-gray-900 dark:text-gray-100"
                      title={secondaryText!}
                    >
                      {secondaryText}
                    </div>
                  )}
                </div>

                {/* USD price badge (optional) — RTL-safe align */}
                {usdAmount && (
                  <span
                    className="
                      ms-auto rounded-full bg-white px-2.5 py-1 text-xs font-semibold
                      text-gray-800 ring-1 ring-gray-200 dark:bg-neutral-900 dark:text-gray-200 dark:ring-neutral-700
                    "
                    title={usdAmount}
                  >
                    {usdAmount}
                  </span>
                )}
              </div>
            </div>
          );
        })()}

        {/* Actions (leave as-is but ensure spacing) */}
        <div className="mt-auto">
          <div className="grid grid-cols-1 gap-3 pt-2">
            {/* Installation button (optional) */}
            {/* {onInstallationClick && (
              <button
                onClick={handleInstallationClick}
                className="w-full bg-gradient-to-r from-emerald-600 to-emerald-700 text-white py-2.5 sm:py-3 rounded-xl font-bold hover:from-emerald-700 hover:to-emerald-800 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 text-sm sm:text-base"
                aria-label={`${t('results.actions.installation')} - ${decodedTitleHebrew || decodedTitle}`}
              >
                {t('results.actions.installation')}
              </button>
            )} */}

            {/* Go to product button - uses the whole card click now */}
            <div className="flex items-center justify-center gap-2 text-gray-600 text-sm">
              <ShoppingCart className="w-4 h-4" />
              <span>{t('results.actions.clickToOpen', 'Click to open product')}</span>
              <ExternalLink className="w-4 h-4" />
            </div>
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
    prevProps.item.shippingStatus === nextProps.item.shippingStatus &&
    prevProps.item.deliveryPhrase === nextProps.item.deliveryPhrase &&
    prevProps.item.condition === nextProps.item.condition &&
    prevProps.reqId === nextProps.reqId &&
    prevProps.onInstallationClick === nextProps.onInstallationClick
  );
});
