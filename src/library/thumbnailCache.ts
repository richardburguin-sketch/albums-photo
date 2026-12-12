import { getDb } from '../storage/db';

/** Object URLs of the thumbnails recently shown. Old ones are revoked to free memory. */
const MAX_URLS = 600;
const urls = new Map<string, string>();
const pending = new Map<string, Promise<string | null>>();

export function cachedThumbnailUrl(id: string): string | undefined {
  const url = urls.get(id);
  if (url) {
    // Refresh its position (Map keeps insertion order => least recently used first)
    urls.delete(id);
    urls.set(id, url);
  }
  return url;
}

export function loadThumbnailUrl(id: string): Promise<string | null> {
  const cached = cachedThumbnailUrl(id);
  if (cached) return Promise.resolve(cached);
  let promise = pending.get(id);
  if (!promise) {
    promise = (async () => {
      const record = await (await getDb()).get('thumbnails', id);
      if (!record) return null;
      const url = URL.createObjectURL(record.blob);
      urls.set(id, url);
      while (urls.size > MAX_URLS) {
        const [oldestId, oldestUrl] = urls.entries().next().value as [string, string];
        urls.delete(oldestId);
        URL.revokeObjectURL(oldestUrl);
      }
      return url;
    })().finally(() => pending.delete(id));
    pending.set(id, promise);
  }
  return promise;
}

/** Forgets thumbnails that were rebuilt (changed file re-indexed). */
export function evictThumbnails(ids: Iterable<string>): void {
  for (const id of ids) {
    const url = urls.get(id);
    if (url) URL.revokeObjectURL(url);
    urls.delete(id);
  }
}
