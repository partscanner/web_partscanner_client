import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// Import translation files
import heTranslations from './locales/he.json';
import enTranslations from './locales/en.json';

const STORAGE_KEY = 'app.lang';

const resources = {
    he: {
        translation: heTranslations,
    },
    en: {
        translation: enTranslations,
    },
};

/**
 * Get initial language from localStorage or default to Hebrew
 * @returns 'he' or 'en'
 */
const getInitialLanguage = (): string => {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored === 'he' || stored === 'en') {
            return stored;
        }
    } catch (error) {
        console.warn('Failed to read language from localStorage:', error);
    }
    return 'he'; // Default to Hebrew
};

/**
 * Set initial dir and lang attributes on document root before React mounts
 * This prevents flicker and CLS issues
 */
const setInitialDirection = (lang: string) => {
    const dir = lang === 'he' ? 'rtl' : 'ltr';
    document.documentElement.dir = dir;
    document.documentElement.lang = lang;
};

const initialLanguage = getInitialLanguage();
setInitialDirection(initialLanguage);

i18n
    .use(initReactI18next)
    .init({
        resources,
        lng: initialLanguage, // Use stored language or default to Hebrew
        fallbackLng: 'en',
        interpolation: {
            escapeValue: false, // React already escapes by default
        },
        debug: process.env.NODE_ENV === 'development',
    });

// Listen for language changes and sync HTML attributes
i18n.on('languageChanged', (lang) => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'he' ? 'rtl' : 'ltr';
    
    // Debug logging in development
    if (process.env.NODE_ENV === 'development') {
        console.log('[i18n] Language changed to:', lang, 'dir:', document.documentElement.dir);
    }
});

// Expose for console debugging
if (typeof window !== 'undefined') {
    (window as any).__i18n = i18n;
}

// Export both as default and named export for flexibility
export default i18n;
export { i18n };
