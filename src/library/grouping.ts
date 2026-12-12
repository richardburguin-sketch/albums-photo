import type { PhotoRecord } from './types';

/** Most recent first; same date => by path, so the order is stable. */
export function comparePhotos(a: PhotoRecord, b: PhotoRecord): number {
  return b.takenAt - a.takenAt || a.path.localeCompare(b.path) || a.id.localeCompare(b.id);
}

export function sortPhotos(photos: PhotoRecord[]): PhotoRecord[] {
  return [...photos].sort(comparePhotos);
}

export type GalleryRow =
  | { kind: 'year'; key: string; year: number; count: number }
  | { kind: 'month'; key: string; year: number; month: number; count: number }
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
  let i = 0;
  while (i < sorted.length) {
    const { year } = yearMonthOf(sorted[i]!);
    let yearEnd = i;
    while (yearEnd < sorted.length && yearMonthOf(sorted[yearEnd]!).year === year) yearEnd++;
    rows.push({ kind: 'year', key: `y${year}`, year, count: yearEnd - i });
    while (i < yearEnd) {
      const { month } = yearMonthOf(sorted[i]!);
      let monthEnd = i;
      while (monthEnd < yearEnd && yearMonthOf(sorted[monthEnd]!).month === month) monthEnd++;
      rows.push({ kind: 'month', key: `m${year}-${month}`, year, month, count: monthEnd - i });
      for (let start = i; start < monthEnd; start += cols) {
        rows.push({
          kind: 'photos',
          key: `p${start}`,
          start,
          end: Math.min(start + cols, monthEnd),
        });
      }
      i = monthEnd;
    }
  }
  return rows;
}

/** Index of the row that holds the photo at `photoIndex`. */
export function rowIndexOfPhoto(rows: GalleryRow[], photoIndex: number): number {
  return rows.findIndex(
    (row) => row.kind === 'photos' && photoIndex >= row.start && photoIndex < row.end,
  );
}
