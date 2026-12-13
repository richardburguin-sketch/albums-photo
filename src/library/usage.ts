import type { PhotoRecord } from './types';

/**
 * How many albums use a photo, by content fingerprint (an album references the photo content,
 * not its path). The album store plugs itself in with `setUsageProvider` (J2).
 */
type UsageProvider = (fingerprint: string) => number;

let provider: UsageProvider = () => 0;

export function usageCount(photo: Pick<PhotoRecord, 'fingerprint'>): number {
  return photo.fingerprint ? provider(photo.fingerprint) : 0;
}

export function setUsageProvider(next: UsageProvider): void {
  provider = next;
}
