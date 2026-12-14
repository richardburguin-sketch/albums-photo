import type { PhotoRecord } from './types';

/**
 * Screen captures (D-23): hidden by default so they do not clutter the library. Found without
 * looking at the picture: the file name, or a screen-like shape with no camera in the metadata.
 * Prudent on purpose: a real photo hidden by mistake is worse than a capture left in view.
 */
const NAME =
  /screen[ _-]?shot|capture[ _-]?d[ _'’-]?[ée]cran|bildschirmfoto|schermata|captura[ _-]de[ _-]pantalla|^scr[_-]?\d|^screen[_-]\d/i;

/** Long side over short side of phone screens (19.5:9, 20:9…); camera photos are 4:3 or 16:9 */
const SCREEN_RATIO = 1.9;

export function screenshotByName(name: string): boolean {
  return NAME.test(name);
}

export function isScreenshot(
  photo: Pick<PhotoRecord, 'name' | 'width' | 'height'> & { hasCamera?: boolean },
): boolean {
  if (screenshotByName(photo.name)) return true;
  if (photo.hasCamera !== false || !photo.width || !photo.height) return false;
  const ratio = Math.max(photo.width, photo.height) / Math.min(photo.width, photo.height);
  return ratio >= SCREEN_RATIO;
}

/** Records indexed before 0.7 carry no flag: only their name is known to tell */
export function isScreenshotRecord(photo: PhotoRecord): boolean {
  return photo.status === 'ok' && (photo.screenshot ?? screenshotByName(photo.name));
}
