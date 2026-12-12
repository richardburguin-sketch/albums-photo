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

/** Month heading of the gallery ("juillet 2024" / "July 2024"); month is 0-11. */
export function formatMonthYear(year: number, month: number, language: Language): string {
  return new Intl.DateTimeFormat(LOCALES[language], {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(year, month, 1)));
}

/** Number with the user's separators ("8 000" / "8,000"). */
export function formatNumber(value: number, language: Language): string {
  return new Intl.NumberFormat(LOCALES[language]).format(value);
}
