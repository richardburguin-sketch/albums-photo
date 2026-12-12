import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { Album, FavoriteRecord } from '../albums/types';
import type { IndexingStateRecord, PhotoRecord, SourceRecord } from '../library/types';

/**
 * Technical name from before the app was called Ambrea. Kept on purpose: renaming the database
 * would lose every library already indexed in the browser (same origin, new name = empty base).
 */
export const DB_NAME = 'albums-photo';
/**
 * Bump and add a step in `upgrade` for every schema change (migrations from v1 on).
 * v2 (J2): albums, and favourites keyed by photo fingerprint.
 */
export const DB_VERSION = 2;

export interface ThumbnailRecord {
  id: string;
  blob: Blob;
}

export interface AlbumsDB extends DBSchema {
  sources: { key: string; value: SourceRecord };
  photos: { key: string; value: PhotoRecord; indexes: { bySource: string } };
  thumbnails: { key: string; value: ThumbnailRecord };
  indexingState: { key: string; value: IndexingStateRecord };
  albums: { key: string; value: Album };
  favorites: { key: string; value: FavoriteRecord };
}

export type Database = IDBPDatabase<AlbumsDB>;

let dbPromise: Promise<Database> | null = null;

export function getDb(): Promise<Database> {
  dbPromise ??= openDB<AlbumsDB>(DB_NAME, DB_VERSION, {
    async upgrade(db, oldVersion, _newVersion, tx) {
      if (oldVersion < 1) {
        db.createObjectStore('sources', { keyPath: 'id' });
        const photos = db.createObjectStore('photos', { keyPath: 'id' });
        photos.createIndex('bySource', 'sourceId');
        db.createObjectStore('thumbnails', { keyPath: 'id' });
        db.createObjectStore('indexingState', { keyPath: 'sourceId' });
      }
      if (oldVersion < 2) {
        db.createObjectStore('albums', { keyPath: 'id' });
        const favorites = db.createObjectStore('favorites', { keyPath: 'fingerprint' });
        // Favourites set on 0.3 and before were stored on the photo: carry them over (UT-J2-05)
        if (oldVersion >= 1) {
          const now = Date.now();
          for (const photo of await tx.objectStore('photos').getAll()) {
            if (photo.favorite && photo.fingerprint) {
              await favorites.put({ fingerprint: photo.fingerprint, createdAt: now });
            }
          }
        }
      }
    },
  });
  return dbPromise;
}

/** Tests only: close and forget the connection so a fresh database can be opened. */
export async function closeDbForTests(): Promise<void> {
  if (dbPromise) (await dbPromise).close();
  dbPromise = null;
}
