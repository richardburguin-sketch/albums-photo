import type { PhotoRecord } from './types';

/** Photos of unknown date (A-01) go last; then most recent first; same date => by path. */
export function comparePhotos(a: PhotoRecord, b: PhotoRecord): number {
  return (
    Number(a.dateEstimated) - Number(b.dateEstimated) ||
    b.takenAt - a.takenAt ||
    a.path.localeCompare(b.path) ||
    a.id.localeCompare(b.id)
  );
}

export function sortPhotos(photos: PhotoRecord[]): PhotoRecord[] {
  return [...photos].sort(comparePhotos);
}

export type GalleryRow =
  | { kind: 'year'; key: string; year: number; count: number }
  | { kind: 'month'; key: string; year: number; month: number; count: number }
  /** Photos without a reliable date (no EXIF, no date in the name), at the end */
  | { kind: 'unknown'; key: string; count: number }
  /** `start`/`end`: indexes in the sorted photo list (end excluded) */
  | { kind: 'photos'; key: string; start: number; end: number };

/** Month (0-11) and year of a photo, read in UTC (dates are wall-clock times stored as UTC). */
export function yearMonthOf(photo: PhotoRecord): { year: number; month: number } {
  const date = new Date(photo.takenAt);
  return { year: date.getUTCFullYear(), month: date.getUTCMonth() };
}

/**
 * Builds the rows of the gallery from photos already sorted with `comparePhotos`:
 * a heading per year, a heading per month, then rows of `columns` photos.
 */
export function buildGalleryRows(sorted: PhotoRecord[], columns: number): GalleryRow[] {
  const cols = Math.max(1, Math.floor(columns));
  const rows: GalleryRow[] = [];
  const pushPhotos = (from: number, to: number) => {
    for (let start = from; start < to; start += cols) {
      rows.push({ kind: 'photos', key: `p${start}`, start, end: Math.min(start + cols, to) });
    }
  };
  // Sorted with comparePhotos: the dated photos come first, the unknown dates last
  let datedEnd = sorted.findIndex((p) => p.dateEstimated);
  if (datedEnd < 0) datedEnd = sorted.length;
  let i = 0;
  while (i < datedEnd) {
    const { year } = yearMonthOf(sorted[i]!);
    let yearEnd = i;
    while (yearEnd < datedEnd && yearMonthOf(sorted[yearEnd]!).year === year) yearEnd++;
    rows.push({ kind: 'year', key: `y${year}`, year, count: yearEnd - i });
    while (i < yearEnd) {
      const { month } = yearMonthOf(sorted[i]!);
      let monthEnd = i;
      while (monthEnd < yearEnd && yearMonthOf(sorted[monthEnd]!).month === month) monthEnd++;
      rows.push({ kind: 'month', key: `m${year}-${month}`, year, month, count: monthEnd - i });
      pushPhotos(i, monthEnd);
      i = monthEnd;
    }
  }
  if (datedEnd < sorted.length) {
    rows.push({ kind: 'unknown', key: 'unknown', count: sorted.length - datedEnd });
    pushPhotos(datedEnd, sorted.length);
  }
  return rows;
}

/** Index of the row that holds the photo at `photoIndex`. */
export function rowIndexOfPhoto(rows: GalleryRow[], photoIndex: number): number {
  return rows.findIndex(
    (row) => row.kind === 'photos' && photoIndex >= row.start && photoIndex < row.end,
  );
}
