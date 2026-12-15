import { create } from 'zustand';
import type { PhotoRecord } from '../library/types';
import { setUsageProvider } from '../library/usage';
import { appendPages, fillPhotos, removeFingerprint } from '../editor/layout';
import type { Layout } from '../editor/types';
import { getDb } from '../storage/db';
import {
  ALBUM_SCHEMA_VERSION,
  ALBUM_TITLE_MAX,
  withFormat,
  type Album,
  type AlbumFormat,
} from './types';

export interface AddResult {
  added: number;
  duplicates: number;
}

interface AlbumsState {
  ready: boolean;
  albums: Album[];
  /** fingerprint → number of albums using it (badge "dans N albums", filter "Jamais utilisées") */
  usage: Map<string, number>;
  load(): Promise<void>;
  create(title: string, format?: AlbumFormat): Promise<Album | null>;
  rename(id: string, title: string): Promise<void>;
  remove(id: string): Promise<void>;
  addPhotos(id: string, photos: PhotoRecord[]): Promise<AddResult>;
  /** Removes a photo from the album, and from every page where it was placed */
  removePhoto(id: string, fingerprint: string): Promise<void>;
  /** Saves the page layout of an album (J3) */
  setLayout(id: string, layout: Layout): Promise<void>;
  /** Turns « Made with Ambrea » on the last printed page on or off (J4) */
  setColophon(id: string, on: boolean): Promise<void>;
  /**
   * Adds albums from a backup. An album that exists here too keeps its most recent version, so
   * an old backup never wipes recent changes. Returns how many albums were written.
   */
  importAlbums(albums: Album[]): Promise<number>;
}

/** Trims, collapses spaces and caps the length. Returns '' for a blank title. */
export function cleanTitle(title: string): string {
  return title.replace(/\s+/g, ' ').trim().slice(0, ALBUM_TITLE_MAX);
}

/** Newest first: the album being worked on is at the top. */
function sortAlbums(albums: Album[]): Album[] {
  return [...albums].sort((a, b) => b.createdAt - a.createdAt || a.id.localeCompare(b.id));
}

export function computeUsage(albums: Album[]): Map<string, number> {
  const usage = new Map<string, number>();
  for (const album of albums) {
    for (const fingerprint of new Set(album.items.map((i) => i.fingerprint))) {
      usage.set(fingerprint, (usage.get(fingerprint) ?? 0) + 1);
    }
  }
  return usage;
}

async function save(album: Album): Promise<void> {
  await (await getDb()).put('albums', album);
}

export const useAlbums = create<AlbumsState>()((set, get) => {
  const commit = (albums: Album[]) => {
    const usage = computeUsage(albums);
    setUsageProvider((fingerprint) => usage.get(fingerprint) ?? 0);
    set({ albums: sortAlbums(albums), usage });
  };
  const update = async (id: string, change: (album: Album) => Album | null) => {
    const album = get().albums.find((a) => a.id === id);
    if (!album) return null;
    const next = change(album);
    if (!next) return album;
    const updated = { ...next, updatedAt: Date.now() };
    commit(get().albums.map((a) => (a.id === id ? updated : a)));
    await save(updated);
    return updated;
  };

  return {
    ready: false,
    albums: [],
    usage: new Map(),

    async load() {
      // Albums made before J4 get their format here (review of PR #12, finding 1)
      const albums = (await (await getDb()).getAll('albums')).map(withFormat);
      commit(albums);
      set({ ready: true });
    },

    async create(title, format = 'square-30') {
      const clean = cleanTitle(title);
      if (!clean) return null;
      const now = Date.now();
      const album: Album = {
        id: `album:${crypto.randomUUID()}`,
        schemaVersion: ALBUM_SCHEMA_VERSION,
        title: clean,
        format,
        createdAt: now,
        updatedAt: now,
        items: [],
      };
      commit([...get().albums, album]);
      await save(album);
      return album;
    },

    async setColophon(id, on) {
      await update(id, (album) =>
        (album.colophon !== false) === on ? null : { ...album, colophon: on },
      );
    },

    async rename(id, title) {
      const clean = cleanTitle(title);
      if (!clean) return;
      await update(id, (album) => (album.title === clean ? null : { ...album, title: clean }));
    },

    async remove(id) {
      commit(get().albums.filter((a) => a.id !== id));
      await (await getDb()).delete('albums', id);
    },

    async addPhotos(id, photos) {
      let result: AddResult = { added: 0, duplicates: 0 };
      await update(id, (album) => {
        const present = new Set(album.items.map((i) => i.fingerprint));
        const now = Date.now();
        const items = [...album.items];
        for (const photo of photos) {
          // Only displayable photos with a fingerprint can be referenced
          if (photo.status !== 'ok' || !photo.fingerprint) continue;
          if (present.has(photo.fingerprint)) {
            result = { ...result, duplicates: result.duplicates + 1 };
            continue;
          }
          present.add(photo.fingerprint);
          items.push({ fingerprint: photo.fingerprint, photoId: photo.id, addedAt: now });
          result = { ...result, added: result.added + 1 };
        }
        if (result.added === 0) return null;
        if (!album.layout) return { ...album, items };
        // D-34: the photos added after the layout get their own pages at the end of the book
        const added = items.slice(album.items.length).map((i) => i.fingerprint);
        const byFingerprint = new Map(photos.map((p) => [p.fingerprint, p]));
        const layout = appendPages(
          album.layout,
          fillPhotos(added, (f) => byFingerprint.get(f)),
        );
        return { ...album, items, layout };
      });
      return result;
    },

    async removePhoto(id, fingerprint) {
      await update(id, (album) => ({
        ...album,
        items: album.items.filter((i) => i.fingerprint !== fingerprint),
        ...(album.layout ? { layout: removeFingerprint(album.layout, fingerprint) } : {}),
      }));
    },

    async setLayout(id, layout) {
      await update(id, (album) =>
        album.layout === layout ? null : { ...album, schemaVersion: ALBUM_SCHEMA_VERSION, layout },
      );
    },

    async importAlbums(albums) {
      const byId = new Map(get().albums.map((a) => [a.id, a]));
      const written = albums.filter((album) => {
        const local = byId.get(album.id);
        return !local || album.updatedAt > local.updatedAt;
      });
      for (const album of written) byId.set(album.id, album);
      commit([...byId.values()]);
      const db = await getDb();
      const tx = db.transaction('albums', 'readwrite');
      await Promise.all([...written.map((a) => tx.store.put(a)), tx.done]);
      return written.length;
    },
  };
});

/**
 * Resolves the photos of an album against the library, by fingerprint. A photo whose file is
 * not in the library any more comes back as `null` (shown as "Photo introuvable").
 */
export function resolveAlbumPhotos(
  album: Album,
  byFingerprint: Map<string, PhotoRecord>,
): (PhotoRecord | null)[] {
  return album.items.map((item) => byFingerprint.get(item.fingerprint) ?? null);
}

/** Tests only */
export function resetAlbumsForTests(): void {
  setUsageProvider(() => 0);
  useAlbums.setState({ ready: false, albums: [], usage: new Map() });
}
