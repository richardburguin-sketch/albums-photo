import exifr from 'exifr';
import { detectFormat, readImageSize, type ImageFormat } from './formats';

/** Enough to hold the EXIF block and the JPEG frame header of virtually every photo. */
export const HEADER_BYTES = 256 * 1024;

export interface PhotoMetadata {
  format: ImageFormat | null;
  takenAt: number;
  dateEstimated: boolean;
  width: number;
  height: number;
  orientation: number;
  isPortrait: boolean;
}

interface ExifTags {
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
 * Without an EXIF date, falls back to the file date and flags it as estimated.
 */
export async function readMetadata(file: Blob & { lastModified: number }): Promise<PhotoMetadata> {
  const header = new Uint8Array(await file.slice(0, HEADER_BYTES).arrayBuffer());
  const format = detectFormat(header);
  let tags: ExifTags | undefined;
  if (format) {
    try {
      tags = (await exifr.parse(header.buffer, {
        pick: [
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
  const orientation =
    typeof tags?.Orientation === 'number' && tags.Orientation >= 1 && tags.Orientation <= 8
      ? tags.Orientation
      : 1;
  const stored = (format && readImageSize(header, format)) ||
    (tags?.ExifImageWidth && tags.ExifImageHeight
      ? { width: tags.ExifImageWidth, height: tags.ExifImageHeight }
      : null) || { width: 0, height: 0 };
  const [width, height] = isQuarterTurn(orientation)
    ? [stored.height, stored.width]
    : [stored.width, stored.height];

  return {
    format,
    takenAt: exifDate ? wallClockToUtc(exifDate) : wallClockToUtc(new Date(file.lastModified)),
    dateEstimated: !exifDate,
    width,
    height,
    orientation,
    isPortrait: height > width,
  };
}
