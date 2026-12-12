import type { PhotoRecord } from '../library/types';
import { getDb } from '../storage/db';
import type { IndexOutput } from './indexFile';

/** Stores a photo record and its thumbnail together, so the cache never holds half a photo. */
export async function saveIndexResult({ record, thumbnail }: IndexOutput): Promise<PhotoRecord> {
  const db = await getDb();
  const tx = db.transaction(['photos', 'thumbnails'], 'readwrite');
  await Promise.all([
    tx.objectStore('photos').put(record),
    thumbnail
      ? tx.objectStore('thumbnails').put({ id: record.id, blob: thumbnail })
      : tx.objectStore('thumbnails').delete(record.id),
    tx.done,
  ]);
  return record;
}
