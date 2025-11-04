import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import heTranslations from './locales/he.json';

/**
 * Hebrew-only i18n instance for components that should always display in Hebrew
 * regardless of the global language setting (e.g., product result cards)
 */
const hebrewOnlyI18n = i18n.createInstance();

hebrewOnlyI18n
    .use(initReactI18next)
    .init({
        resources: {
            he: {
                translation: heTranslations,
            },
        },
        lng: 'he',
        fallbackLng: 'he',
        interpolation: {
            escapeValue: false,
        },
        debug: false,
    });

export default hebrewOnlyI18n;

