import type { Language } from './index';

const LOCALES: Record<Language, string> = { fr: 'fr-FR', en: 'en-US' };

/** UT-23: long date in the user's language ("14 juillet 2024" / "July 14, 2024"). */
export function formatLongDate(date: Date, language: Language): string {
  return new Intl.DateTimeFormat(LOCALES[language], {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}
