/**
 * Google Tag Manager Initialization
 * Only loads GTM in production environments
 */

const GTM_ID = 'GTM-PZG69L3F';

declare global {
    interface Window {
        dataLayer: any[];
    }
}

export function initGTM(): void {
    // Only initialize in production
    // if (import.meta.env.MODE !== 'production') {
    //     console.log('🔕 GTM disabled in development environment');
    //     return;
    // }

    // Initialize dataLayer
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
        'gtm.start': new Date().getTime(),
        event: 'gtm.js'
    });

    // Load GTM script
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;

    const firstScript = document.getElementsByTagName('script')[0];
    firstScript.parentNode?.insertBefore(script, firstScript);

    console.log('✅ GTM initialized:', GTM_ID);
}

/**
 * Push custom events to GTM dataLayer
 * @param event - Event name
 * @param data - Additional event data
 */
export function pushGTMEvent(event: string, data: Record<string, any> = {}): void {
    if (!window.dataLayer) {
        console.warn('GTM dataLayer not initialized');
        return;
    }

    window.dataLayer.push({
        event,
        ...data
    });
}

/**
 * Track virtual page views (for SPA navigation)
 * @param pagePath - The virtual page path
 * @param pageTitle - The page title
 */
export function trackPageView(pagePath: string, pageTitle: string): void {
    pushGTMEvent('page_view', {
        page_path: pagePath,
        page_title: pageTitle
    });
}

