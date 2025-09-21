import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// Import translation files
import heTranslations from './locales/he.json';
import enTranslations from './locales/en.json';

const resources = {
    he: {
        translation: heTranslations,
    },
    en: {
        translation: enTranslations,
    },
};

i18n
    .use(initReactI18next)
    .init({
        resources,
        lng: 'he', // Default language: Hebrew
        fallbackLng: 'en',
        interpolation: {
            escapeValue: false, // React already escapes by default
        },
        debug: process.env.NODE_ENV === 'development',
    });

export default i18n;
