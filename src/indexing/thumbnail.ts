import type { PhotoRecord } from '../library/types';
import { decodeToBitmap } from './heic';

/** Longest side of a thumbnail, in pixels: sharp tiles on high-density screens. */
export const THUMBNAIL_SIZE = 400;

/**
 * Builds a WebP thumbnail (browser / worker only). The browser decodes the picture straight to
 * the target size and applies the EXIF orientation, so a 6 000 px photo never sits in memory
 * at full size.
 */
export async function makeThumbnail(file: Blob, record: PhotoRecord): Promise<Blob> {
  const { width, height } = record;
  const scale = width && height ? Math.min(1, THUMBNAIL_SIZE / Math.max(width, height)) : 1;
  const options: ImageBitmapOptions = { imageOrientation: 'from-image', resizeQuality: 'medium' };
  if (width && height && scale < 1) {
    options.resizeWidth = Math.max(1, Math.round(width * scale));
    options.resizeHeight = Math.max(1, Math.round(height * scale));
  }
  // HEIC: decoded by libheif where the browser cannot (J4.5)
  const bitmap = await decodeToBitmap(file, options);
  try {
    const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
    const context = canvas.getContext('2d');
    if (!context) throw new Error('2d context unavailable');
    context.drawImage(bitmap, 0, 0);
    return await canvas.convertToBlob({ type: 'image/webp', quality: 0.8 });
  } finally {
    bitmap.close();
  }
}
