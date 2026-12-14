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

/** Size of files, rounded ("85 Mo" / "85 MB", "1,2 Go" / "1.2 GB") – D-21 */
export function formatBytes(bytes: number, language: Language): string {
  const units = ['byte', 'kilobyte', 'megabyte', 'gigabyte'] as const;
  let value = bytes;
  let unit = 0;
  while (value >= 1000 && unit < units.length - 1) {
    value /= 1000;
    unit++;
  }
  return new Intl.NumberFormat(LOCALES[language], {
    style: 'unit',
    unit: units[unit],
    unitDisplay: 'short',
    maximumFractionDigits: value < 10 && unit > 1 ? 1 : 0,
  }).format(value);
}

/** « environ 20 s » / « about 3 min » (EV-24): duration with the user's units */
export function formatDuration(
  parts: { unit: 's' | 'min' | 'h'; value: number; minutes?: number },
  language: Language,
): string {
  const unit = (value: number, name: 'second' | 'minute' | 'hour') =>
    new Intl.NumberFormat(LOCALES[language], {
      style: 'unit',
      unit: name,
      unitDisplay: 'short',
    }).format(value);
  if (parts.unit === 's') return unit(parts.value, 'second');
  if (parts.unit === 'min') return unit(parts.value, 'minute');
  const hours = unit(parts.value, 'hour');
  return parts.minutes ? `${hours} ${unit(parts.minutes, 'minute')}` : hours;
}
