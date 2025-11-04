import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import heTranslations from './locales/he.json';

/**
 * Hebrew-only i18n instance for ResultCard component.
 * This ensures the product card UI remains in Hebrew regardless of global language setting.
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
