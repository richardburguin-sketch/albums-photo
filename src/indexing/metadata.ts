import exifr from 'exifr';
import type { DateSource } from '../library/types';
import { dateFromFileName } from './fileNameDate';
import { detectFormat, readImageSize, type ImageFormat } from './formats';
import { findExifTiff } from './heic';

/** Enough to hold the EXIF block and the JPEG frame header of virtually every photo. */
export const HEADER_BYTES = 256 * 1024;

export interface PhotoMetadata {
  format: ImageFormat | null;
  takenAt: number;
  dateEstimated: boolean;
  dateSource: DateSource;
  width: number;
  height: number;
  orientation: number;
  isPortrait: boolean;
  /** A camera maker or model is written in the metadata (a screen capture has none, D-23) */
  hasCamera: boolean;
}

interface ExifTags {
  Make?: string;
  Model?: string;
  DateTimeOriginal?: Date;
  CreateDate?: Date;
  ModifyDate?: Date;
  Orientation?: number;
  ExifImageWidth?: number;
  ExifImageHeight?: number;
}

/** Converts a local wall-clock date into the same wall-clock time encoded in UTC. */
export function wallClockToUtc(date: Date): number {
  return Date.UTC(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    date.getHours(),
    date.getMinutes(),
    date.getSeconds(),
  );
}

const isValidDate = (d: unknown): d is Date => d instanceof Date && !Number.isNaN(d.getTime());

/** Orientations 5 to 8 rotate the picture by 90°: displayed width and height are swapped. */
export const isQuarterTurn = (orientation: number): boolean => orientation >= 5 && orientation <= 8;

/**
 * UT-01, UT-02, UT-03: capture date, orientation and displayed size of a photo.
 * Without an EXIF date, uses a date found in the file name (A-01), and only then the file date,
 * flagged as estimated.
 */
export function fallbackDate(file: { name?: string; lastModified: number }): {
  takenAt: number;
  dateEstimated: boolean;
  dateSource: DateSource;
} {
  const fromName = file.name ? dateFromFileName(file.name) : null;
  if (fromName !== null) return { takenAt: fromName, dateEstimated: false, dateSource: 'filename' };
  return {
    takenAt: wallClockToUtc(new Date(file.lastModified)),
    dateEstimated: true,
    dateSource: 'file',
  };
}

export async function readMetadata(
  file: Blob & { lastModified: number; name?: string },
): Promise<PhotoMetadata> {
  const header = new Uint8Array(await file.slice(0, HEADER_BYTES).arrayBuffer());
  const format = detectFormat(header);
  let tags: ExifTags | undefined;
  if (format) {
    try {
      // HEIF: the EXIF TIFF block itself (J4.5, see findExifTiff)
      const tiffAt = format === 'heif' ? findExifTiff(header) : -1;
      tags = (await exifr.parse(tiffAt >= 0 ? header.subarray(tiffAt) : header.buffer, {
        pick: [
          'Make',
          'Model',
          'DateTimeOriginal',
          'CreateDate',
          'ModifyDate',
          'Orientation',
          'ExifImageWidth',
          'ExifImageHeight',
        ],
        translateValues: false,
      })) as ExifTags | undefined;
    } catch {
      tags = undefined; // Damaged EXIF: keep going with the file date
    }
  }

  const exifDate = [tags?.DateTimeOriginal, tags?.CreateDate, tags?.ModifyDate].find(isValidDate);
  // HEIF: the rotation is in the file's own boxes (irot), applied by the decoder and already in
  // the size read from the header; the EXIF orientation must not turn the picture again (J4.5)
  const orientation =
    format !== 'heif' &&
    typeof tags?.Orientation === 'number' &&
    tags.Orientation >= 1 &&
    tags.Orientation <= 8
      ? tags.Orientation
      : 1;
  // HEIF: no fallback on the EXIF size, which is not turned like the picture (review of PR #37)
  const stored = (format && readImageSize(header, format)) ||
    (format !== 'heif' && tags?.ExifImageWidth && tags.ExifImageHeight
      ? { width: tags.ExifImageWidth, height: tags.ExifImageHeight }
      : null) || { width: 0, height: 0 };
  const [width, height] = isQuarterTurn(orientation)
    ? [stored.height, stored.width]
    : [stored.width, stored.height];

  const date = exifDate
    ? { takenAt: wallClockToUtc(exifDate), dateEstimated: false, dateSource: 'exif' as const }
    : fallbackDate(file);
  return {
    format,
    ...date,
    width,
    height,
    orientation,
    isPortrait: height > width,
    hasCamera: Boolean(tags?.Make?.trim() || tags?.Model?.trim()),
  };
}
