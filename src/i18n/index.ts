import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import pt from './locales/pt.json';
import en from './locales/en.json';
import es from './locales/es.json';
import fr from './locales/fr.json';
import de from './locales/de.json';
import it from './locales/it.json';
import ja from './locales/ja.json';
import ko from './locales/ko.json';
import ar from './locales/ar.json';
import zh from './locales/zh.json';
import tr from './locales/tr.json';

const supportedLngs = ['pt', 'en', 'es', 'fr', 'de', 'it', 'ja', 'ko', 'ar', 'zh', 'tr'];

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      pt: { translation: pt },
      en: { translation: en },
      es: { translation: es },
      fr: { translation: fr },
      de: { translation: de },
      it: { translation: it },
      ja: { translation: ja },
      ko: { translation: ko },
      ar: { translation: ar },
      zh: { translation: zh },
      tr: { translation: tr },
    },
    supportedLngs,
    nonExplicitSupportedLngs: true,
    load: 'languageOnly',
    cleanCode: true,
    fallbackLng: (code) => {
      const normalizedCode = code?.split('-')[0];
      return normalizedCode && supportedLngs.includes(normalizedCode)
        ? [normalizedCode]
        : ['pt'];
    },
    interpolation: {
      escapeValue: false,
    },
    returnNull: false,
    returnEmptyString: false,
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
      lookupLocalStorage: 'i18nextLng',
    },
  });

export default i18n;
