import { create } from 'zustand';
import { indexSource, interruptedIndexings, type IndexingSummary } from '../indexing/controller';
import { WorkerIndexer, type Indexer } from '../indexing/indexer';
import type { PhotoSource } from '../sources/PhotoSource';
import { restoreSources, saveSource } from '../sources/registry';
import { fallbackDate } from '../indexing/metadata';
import { getDb } from '../storage/db';
import { comparePhotos } from './grouping';
import { evictThumbnails } from './thumbnailCache';
import type { IndexingStateRecord, PhotoRecord, SourceRecord } from './types';
import { usageCount } from './usage';

export type LibraryFilter = 'all' | 'favorites' | 'unused';

export interface IndexingView {
  status: 'idle' | 'scanning' | 'indexing' | 'done';
  done: number;
  total: number;
  sourceLabel: string;
  summary: IndexingSummary | null;
}

interface LibraryState {
  ready: boolean;
  photos: PhotoRecord[];
  sources: SourceRecord[];
  filter: LibraryFilter;
  viewerId: string | null;
  indexing: IndexingView;
  /** Indexings left unfinished by a previous visit */
  interrupted: IndexingStateRecord[];
  error: string | null;
  load(): Promise<void>;
  indexFolder(source: PhotoSource): Promise<void>;
  toggleFavorite(id: string): Promise<void>;
  setFilter(filter: LibraryFilter): void;
  openViewer(id: string): void;
  closeViewer(): void;
  dismissSummary(): void;
}

const IDLE: IndexingView = { status: 'idle', done: 0, total: 0, sourceLabel: '', summary: null };

let indexerFactory: () => Indexer = () => new WorkerIndexer();

/** Tests only: index on the main thread instead of a Web Worker. */
export function setIndexerFactory(factory: () => Indexer): void {
  indexerFactory = factory;
}

/** Photos shown with the current filter, in gallery order. */
export function filterPhotos(photos: PhotoRecord[], filter: LibraryFilter): PhotoRecord[] {
  if (filter === 'favorites') return photos.filter((p) => p.favorite);
  if (filter === 'unused') return photos.filter((p) => usageCount(p.id) === 0);
  return photos;
}

/**
 * Records indexed before 0.2.1 have no `dateSource`: their estimated dates are re-read from the
 * file name (A-01), without re-indexing the library. Updates the records in place and returns
 * the changed ones, to be saved.
 */
export function migrateDates(photos: PhotoRecord[]): PhotoRecord[] {
  const changed: PhotoRecord[] = [];
  for (const photo of photos) {
    if (photo.dateSource) continue;
    if (!photo.dateEstimated) {
      photo.dateSource = 'exif';
    } else {
      const date = fallbackDate(photo);
      if (date.dateSource === 'filename') Object.assign(photo, date);
      else photo.dateSource = 'file';
    }
    changed.push(photo);
  }
  return changed;
}

function mergePhotos(current: PhotoRecord[], incoming: PhotoRecord[]): PhotoRecord[] {
  const byId = new Map(current.map((p) => [p.id, p]));
  for (const record of incoming) byId.set(record.id, record);
  return [...byId.values()].sort(comparePhotos);
}

export const useLibrary = create<LibraryState>()((set, get) => ({
  ready: false,
  photos: [],
  sources: [],
  filter: 'all',
  viewerId: null,
  indexing: IDLE,
  interrupted: [],
  error: null,

  async load() {
    const db = await getDb();
    const [photos, sources, interrupted] = await Promise.all([
      db.getAll('photos'),
      restoreSources(),
      interruptedIndexings(),
    ]);
    const migrated = migrateDates(photos);
    if (migrated.length > 0) {
      const tx = db.transaction('photos', 'readwrite');
      await Promise.all([...migrated.map((p) => tx.store.put(p)), tx.done]);
    }
    // The state is saved every batch: photos saved after the last save are counted too (A-07)
    const counts = new Map<string, number>();
    for (const photo of photos) counts.set(photo.sourceId, (counts.get(photo.sourceId) ?? 0) + 1);
    const resumable = interrupted.map((state) => ({
      ...state,
      done: Math.min(state.total, Math.max(state.done, counts.get(state.sourceId) ?? 0)),
    }));
    set({ ready: true, photos: photos.sort(comparePhotos), sources, interrupted: resumable });
  },

  async indexFolder(source) {
    if (get().indexing.status === 'scanning' || get().indexing.status === 'indexing') return;
    // Ask the browser to keep the cache even when the disk gets full (best effort)
    void navigator.storage?.persist?.().catch(() => false);
    const record = await saveSource(source);
    set((s) => ({
      sources: [...s.sources.filter((r) => r.id !== record.id), record],
      interrupted: s.interrupted.filter((i) => i.sourceId !== source.id),
      indexing: { ...IDLE, status: 'scanning', sourceLabel: source.label },
      error: null,
    }));

    const indexer = indexerFactory();
    let buffer: PhotoRecord[] = [];
    let timer: ReturnType<typeof setTimeout> | null = null;
    const flush = () => {
      timer = null;
      if (buffer.length === 0) return;
      const incoming = buffer;
      buffer = [];
      evictThumbnails(incoming.map((r) => r.id));
      set((s) => ({ photos: mergePhotos(s.photos, incoming) }));
    };
    try {
      const summary = await indexSource(source, {
        indexer,
        onProgress: ({ phase, done, total }) =>
          set((s) => ({ indexing: { ...s.indexing, status: phase, done, total } })),
        onRecords: (records) => {
          buffer.push(...records);
          // The gallery fills up as photos arrive, without re-sorting on every single photo
          timer ??= setTimeout(flush, 250);
        },
      });
      if (timer) clearTimeout(timer);
      flush();
      set((s) => ({ indexing: { ...s.indexing, status: 'done', summary } }));
    } catch (error) {
      if (timer) clearTimeout(timer);
      flush();
      // Technical details stay in the console; the user gets a translated message (A-02)
      console.error(error);
      set({ indexing: IDLE, error: error instanceof Error ? error.message : String(error) });
    } finally {
      indexer.dispose();
    }
  },

  async toggleFavorite(id) {
    const photo = get().photos.find((p) => p.id === id);
    if (!photo) return;
    const updated = { ...photo, favorite: !photo.favorite };
    set((s) => ({ photos: s.photos.map((p) => (p.id === id ? updated : p)) }));
    const db = await getDb();
    const tx = db.transaction('photos', 'readwrite');
    const stored = await tx.store.get(id);
    if (stored) await tx.store.put({ ...stored, favorite: updated.favorite });
    await tx.done;
  },

  setFilter(filter) {
    set({ filter });
  },

  openViewer(id) {
    set({ viewerId: id });
  },

  closeViewer() {
    set({ viewerId: null });
  },

  dismissSummary() {
    set({ indexing: IDLE });
  },
}));

/** Tests only */
export function resetLibraryForTests(): void {
  useLibrary.setState({
    ready: false,
    photos: [],
    sources: [],
    filter: 'all',
    viewerId: null,
    indexing: IDLE,
    interrupted: [],
    error: null,
  });
}
