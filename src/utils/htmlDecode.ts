/**
 * Decode HTML entities in strings
 * Handles common entities like &amp;, &lt;, &gt;, &quot;, &#39;
 */
export function decodeHtmlEntities(text: string): string {
  if (!text || typeof text !== 'string') return text;
  
  const entityMap: Record<string, string> = {
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&quot;': '"',
    '&#39;': "'",
    '&apos;': "'",
    '&nbsp;': ' '
  };

  return text.replace(/&[#\w]+;/g, (entity) => {
    return entityMap[entity] || entity;
  });
}

/**
 * Get a safe fallback image URL for broken/missing product images
 */
export function getFallbackImage(source?: string): string {
  // Return a simple data URL with platform-specific color
  const colors: Record<string, string> = {
    amazon: '#FF9900',
    ebay: '#0064D2', 
    temu: '#00D4AA',
    aliexpress: '#FF5722',
    madeinchina: '#FFA000',
    default: '#6B7280'
  };
  
  const color = colors[source?.toLowerCase() || 'default'] || colors.default;
  
  return `data:image/svg+xml;base64,${btoa(`
    <svg width="200" height="200" xmlns="http://www.w3.org/2000/svg">
      <rect width="200" height="200" fill="${color}" opacity="0.1"/>
      <text x="100" y="100" text-anchor="middle" dominant-baseline="middle" 
            font-family="Arial" font-size="14" fill="${color}">
        ${source ? source.toUpperCase() : 'PRODUCT'}
      </text>
    </svg>
  `)}`;
}

/**
 * Dispatch analytics event for product card interactions
 */
export function trackProductClick(data: {
  reqId: string;
  source: string;
  id?: string | null;
  url: string;
  action?: string;
}) {
  try {
    // Dispatch custom event for analytics
    const event = new CustomEvent('marketplace:product:click', {
      detail: {
        ...data,
        timestamp: Date.now(),
        action: data.action || 'click'
      }
    });
    
    window.dispatchEvent(event);
    
    // Also log in development
    if (process.env.NODE_ENV === 'development') {
      console.log('[Analytics] Product Click:', data);
    }
  } catch (error) {
    console.warn('[Analytics] Failed to track product click:', error);
  }
}
