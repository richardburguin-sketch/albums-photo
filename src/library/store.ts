import { create } from 'zustand';
import { indexSource, interruptedIndexings, type IndexingSummary } from '../indexing/controller';
import { WorkerIndexer, type Indexer } from '../indexing/indexer';
import type { PhotoSource } from '../sources/PhotoSource';
import { restoreSources, saveSource } from '../sources/registry';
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
    set({ ready: true, photos: photos.sort(comparePhotos), sources, interrupted });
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
