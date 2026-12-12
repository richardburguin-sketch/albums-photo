/**
 * Capture date read from a file name, for photos without an EXIF date (A-01).
 * Recognised shapes, among others:
 *   IMG-20220609-WA0000.jpg (WhatsApp)      20250301_092439.jpg (Android)
 *   2015-02-26 20.14.19.jpeg (Dropbox)      PXL_20230412_183015123.jpg (Pixel)
 *   Screenshot_2021-03-04-10-11-12.png      IMG00219-20140724-1819.jpg (BlackBerry)
 * Returns the date as a wall-clock time encoded in UTC (like EXIF dates), or null.
 */
const PATTERN =
  /(?<!\d)((?:19|20)\d{2})[-_.]?(0[1-9]|1[0-2])[-_.]?(0[1-9]|[12]\d|3[01])(?:[ _T.-]?([01]\d|2[0-3])[.:_-]?([0-5]\d)(?:[.:_-]?([0-5]\d))?)?/g;

/** Earliest year accepted: digital photos before 1990 are not credible from a file name. */
const MIN_YEAR = 1990;

export function dateFromFileName(name: string, now: number = Date.now()): number | null {
  for (const match of name.matchAll(PATTERN)) {
    // A bare date must not run into more digits (e.g. a long counter); a time may carry
    // milliseconds after it (PXL_20230412_183015123)
    const next = name[(match.index ?? 0) + match[0].length] ?? '';
    if (!match[4] && /\d/.test(next)) continue;
    const value = toDate(match, now);
    if (value !== null) return value;
  }
  return null;
}

function toDate(match: RegExpMatchArray, now: number): number | null {
  const [, y, mo, d, h, mi, s] = match;
  const year = Number(y);
  const month = Number(mo) - 1;
  const day = Number(d);
  const value = Date.UTC(year, month, day, Number(h ?? 0), Number(mi ?? 0), Number(s ?? 0));
  const check = new Date(value);
  // Rejects impossible days such as 2021-02-30
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month ||
    check.getUTCDate() !== day
  )
    return null;
  // A date in the future (beyond tomorrow) is a counter, not a capture date
  if (year < MIN_YEAR || value > now + 24 * 3600 * 1000) return null;
  return value;
}
