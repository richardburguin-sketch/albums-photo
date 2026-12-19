export type FileKind = 'supported' | 'unsupported' | 'ignored';
import { isHeif, readHeifSize } from './heic';

export type ImageFormat = 'jpeg' | 'png' | 'webp' | 'heif';

/** HEIC / HEIF since 0.8 (J4.5, D-20): iPhone photos */
const SUPPORTED_EXTENSIONS = new Set(['jpg', 'jpeg', 'jpe', 'png', 'webp', 'heic', 'heif']);
/** Photo formats we recognise but cannot display yet: shown as "format not supported" (UT-05). */
const UNSUPPORTED_PHOTO_EXTENSIONS = new Set([
  'avif',
  'tif',
  'tiff',
  'gif',
  'bmp',
  'dng',
  'cr2',
  'cr3',
  'nef',
  'arw',
  'orf',
  'raf',
  'rw2',
]);

export function extensionOf(name: string): string {
  const dot = name.lastIndexOf('.');
  return dot < 0 ? '' : name.slice(dot + 1).toLowerCase();
}

/** Decides from the file name whether a file belongs in the library at all. */
export function classifyFileName(name: string): FileKind {
  if (name.startsWith('.')) return 'ignored';
  const ext = extensionOf(name);
  if (SUPPORTED_EXTENSIONS.has(ext)) return 'supported';
  if (UNSUPPORTED_PHOTO_EXTENSIONS.has(ext)) return 'unsupported';
  return 'ignored';
}

/** Checks the real content (magic bytes): a renamed HEIC must not be taken for a JPEG. */
export function detectFormat(bytes: Uint8Array): ImageFormat | null {
  const b = (i: number) => bytes[i] ?? -1;
  if (b(0) === 0xff && b(1) === 0xd8 && b(2) === 0xff) return 'jpeg';
  if (b(0) === 0x89 && b(1) === 0x50 && b(2) === 0x4e && b(3) === 0x47) return 'png';
  const ascii = (from: number, to: number) => String.fromCharCode(...bytes.subarray(from, to));
  if (bytes.length >= 12 && ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return 'webp';
  if (isHeif(bytes)) return 'heif';
  return null;
}

/** Reads the stored pixel size from the file header (before EXIF orientation). */
export function readImageSize(
  bytes: Uint8Array,
  format: ImageFormat,
): { width: number; height: number } | null {
  if (format === 'heif') return readHeifSize(bytes);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (format === 'png' && bytes.length >= 24) {
    return { width: view.getUint32(16), height: view.getUint32(20) };
  }
  if (format === 'webp' && bytes.length >= 30) {
    const chunk = String.fromCharCode(...bytes.subarray(12, 16));
    if (chunk === 'VP8X') {
      const w = 1 + (bytes[24]! | (bytes[25]! << 8) | (bytes[26]! << 16));
      const h = 1 + (bytes[27]! | (bytes[28]! << 8) | (bytes[29]! << 16));
      return { width: w, height: h };
    }
    if (chunk === 'VP8 ') {
      return {
        width: view.getUint16(26, true) & 0x3fff,
        height: view.getUint16(28, true) & 0x3fff,
      };
    }
    if (chunk === 'VP8L') {
      const bits = view.getUint32(21, true);
      return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
    }
    return null;
  }
  if (format === 'jpeg') {
    let offset = 2;
    while (offset + 9 < bytes.length) {
      if (bytes[offset] !== 0xff) {
        offset++;
        continue;
      }
      const marker = bytes[offset + 1]!;
      // Standalone markers without a length
      if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
        offset += 2;
        continue;
      }
      const length = view.getUint16(offset + 2);
      const isSof =
        marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
      if (isSof) {
        return { height: view.getUint16(offset + 5), width: view.getUint16(offset + 7) };
      }
      offset += 2 + length;
    }
  }
  return null;
}
