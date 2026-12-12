import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';
import en from './en.json';
import fr from './fr.json';

export const SUPPORTED_LANGUAGES = ['fr', 'en'] as const;
export type Language = (typeof SUPPORTED_LANGUAGES)[number];
export const LANGUAGE_STORAGE_KEY = 'ambrea.language';
/** Key used before the app was renamed Ambrea: the saved choice is carried over once. */
const LEGACY_LANGUAGE_KEY = 'albums-photo.language';

try {
  const legacy = localStorage.getItem(LEGACY_LANGUAGE_KEY);
  if (legacy && !localStorage.getItem(LANGUAGE_STORAGE_KEY)) {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, legacy);
  }
  localStorage.removeItem(LEGACY_LANGUAGE_KEY);
} catch {
  // Storage unavailable (private mode): the browser language is used
}

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: { fr: { translation: fr }, en: { translation: en } },
    supportedLngs: [...SUPPORTED_LANGUAGES],
    nonExplicitSupportedLngs: true,
    load: 'languageOnly',
    fallbackLng: 'fr',
    interpolation: { escapeValue: false },
    detection: {
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: LANGUAGE_STORAGE_KEY,
      caches: ['localStorage'],
    },
  });

i18n.on('languageChanged', (lng) => {
  document.documentElement.lang = lng;
});
document.documentElement.lang = i18n.resolvedLanguage ?? 'fr';

export function currentLanguage(): Language {
  const lng = i18n.resolvedLanguage ?? 'fr';
  return (SUPPORTED_LANGUAGES as readonly string[]).includes(lng) ? (lng as Language) : 'fr';
}

export default i18n;
