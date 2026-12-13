import { indexSource, interruptedIndexings } from '../../src/indexing/controller';
import { InlineIndexer } from '../../src/indexing/InlineIndexer';
import { resetAlbumsForTests, useAlbums } from '../../src/albums/store';
import {
  dedupePhotos,
  resetLibraryForTests,
  setIndexerFactory,
  useLibrary,
} from '../../src/library/store';
import type { PhotoRecord } from '../../src/library/types';
import type { ReadOnlyDirectoryHandle } from '../../src/sources/LocalFolderSource';
import { findNesting } from '../../src/sources/nesting';
import type { PhotoSource, SourceEntry } from '../../src/sources/PhotoSource';
import { getDb } from '../../src/storage/db';

const fp = (n: number) => n.toString(16).padStart(64, '0');
function photo(n: number, sourceId = 's', extra: Partial<PhotoRecord> = {}): PhotoRecord {
  return {
    id: `${sourceId}|IMG_${n}.jpg`,
    sourceId,
    path: `IMG_${n}.jpg`,
    name: `IMG_${n}.jpg`,
    size: 1000,
    lastModified: 0,
    fingerprint: fp(n),
    takenAt: Date.UTC(2024, 0, n + 1),
    dateEstimated: false,
    dateSource: 'exif',
    width: 4000,
    height: 3000,
    orientation: 1,
    isPortrait: false,
    status: 'ok',
    favorite: false,
    indexedAt: 0,
    ...extra,
  };
}

function memorySource(id: string, count: number): PhotoSource {
  const files = Array.from({ length: count }, (_, i) => new File([`f${i}`], `f${i}.heic`));
  return {
    id,
    kind: 'file-input',
    label: id,
    async *listFiles(): AsyncIterable<SourceEntry> {
      for (const file of files) yield { path: file.name, file };
    },
    getFile: async () => null,
    hasReadAccess: async () => true,
    requestReadAccess: async () => true,
  };
}

beforeEach(() => {
  resetLibraryForTests();
  resetAlbumsForTests();
  setIndexerFactory(() => new InlineIndexer());
});

describe('v0.4.1 (J2 campaign fixes)', () => {
  // UT-J2-10 (EV-14, D-10)
  it('shows identical copies once and keeps unsupported files', () => {
    const heic = photo(9, 's', { status: 'unsupported', fingerprint: null });
    const list = [photo(1, 'a'), photo(1, 'b'), photo(2, 'a'), heic, { ...heic, id: 'x' }];
    expect(dedupePhotos(list).map((p) => p.id)).toEqual([
      'a|IMG_1.jpg',
      'a|IMG_2.jpg',
      heic.id,
      'x',
    ]);
  });

  // UT-J2-11 (EV-13)
  it('removes a folder from the index, keeping favourites and album items', async () => {
    const db = await getDb();
    await db.put('sources', { id: 'a', kind: 'file-input', label: 'Photos', createdAt: 0 });
    await db.put('sources', { id: 'b', kind: 'file-input', label: '\\', createdAt: 0 });
    for (const p of [photo(1, 'a'), photo(2, 'a'), photo(1, 'b'), photo(3, 'b')]) {
      await db.put('photos', p);
      await db.put('thumbnails', { id: p.id, blob: new Blob(['x']) });
    }
    await db.put('indexingState', {
      sourceId: 'b',
      status: 'running',
      total: 9,
      done: 2,
      updatedAt: 0,
    });
    await useLibrary.getState().load();
    await useLibrary.getState().toggleFavorite('b|IMG_3.jpg');
    const album = (await useAlbums.getState().create('A'))!;
    await useAlbums.getState().addPhotos(album.id, [photo(3, 'b')]);

    await useLibrary.getState().removeSource('b');
    const state = useLibrary.getState();
    expect(state.photos.map((p) => p.id).sort()).toEqual(['a|IMG_1.jpg', 'a|IMG_2.jpg']);
    expect(state.sources.map((s) => s.id)).toEqual(['a']);
    expect(state.interrupted).toEqual([]);
    expect(await db.count('photos')).toBe(2);
    expect(await db.count('thumbnails')).toBe(2);
    expect(await db.get('indexingState', 'b')).toBeUndefined();
    // Kept: they come back if the folder is added again
    expect((await db.getAll('favorites')).map((f) => f.fingerprint)).toEqual([fp(3)]);
    expect(useAlbums.getState().albums[0]!.items.map((i) => i.fingerprint)).toEqual([fp(3)]);
  });

  // UT-J2-12 (EV-13)
  it('stops an indexing: nothing to resume during the scan, resumable afterwards', async () => {
    const early = new AbortController();
    early.abort();
    const scan = await indexSource(memorySource('m1', 5), {
      indexer: new InlineIndexer(),
      signal: early.signal,
    });
    expect(scan).toMatchObject({ aborted: true, indexed: 0 });
    expect(await interruptedIndexings()).toEqual([]);

    // Stopped from the store after the first batch: the folder can be resumed
    const source = memorySource('m2', 50);
    let first = true;
    setIndexerFactory(() => {
      const inline = new InlineIndexer();
      return {
        index: async (inputs, onRecord) => {
          await inline.index(inputs, onRecord);
          if (first) {
            first = false;
            useLibrary.getState().stopIndexing();
          }
        },
        dispose: () => inline.dispose(),
      };
    });
    await useLibrary.getState().indexFolder(source);
    const state = useLibrary.getState();
    expect(state.indexing.status).toBe('idle');
    expect(state.interrupted).toEqual([
      expect.objectContaining({ sourceId: 'm2', status: 'running', total: 50 }),
    ]);
    expect(state.photos.length).toBeLessThan(50);
  });

  // UT-J2-13 (EV-14)
  it('detects a chosen folder that contains, or sits in, a folder already added', async () => {
    const make = (name: string, children: ReadOnlyDirectoryHandle[] = []) => {
      const handle: ReadOnlyDirectoryHandle = {
        kind: 'directory',
        name,
        values: async function* () {},
        getDirectoryHandle: async () => handle,
        getFileHandle: async () => {
          throw new Error('unused');
        },
        isSameEntry: async (other) => other === handle,
        resolve: async (other) => (children.includes(other) ? [other.name] : null),
      };
      return handle;
    };
    const photos = make('Photos');
    const root = make('\\', [photos]);
    const record = (id: string, handle: ReadOnlyDirectoryHandle) => ({
      id,
      kind: 'local-folder' as const,
      label: handle.name,
      handle: handle as unknown as FileSystemDirectoryHandle,
      createdAt: 0,
    });
    expect(await findNesting(root, [record('p', photos)])).toMatchObject({ kind: 'contains' });
    expect(await findNesting(photos, [record('r', root)])).toMatchObject({ kind: 'inside' });
    expect(await findNesting(photos, [record('p', photos)])).toBeNull();
    expect(await findNesting(make('Autre'), [record('p', photos)])).toBeNull();
  });

  // Review of PR #7
  it('UT-J2-14 stopping is quick inside folders without photos, and is reported', async () => {
    const { LocalFolderSource } = await import('../../src/sources/LocalFolderSource');
    const controller = new AbortController();
    let visited = 0;
    // A deep tree of empty folders: the stop must be seen without finding any photo
    const dir = (depth: number): ReadOnlyDirectoryHandle => ({
      kind: 'directory',
      name: `d${depth}`,
      values: async function* () {
        visited++;
        if (visited === 3) controller.abort();
        if (depth < 50) {
          yield dir(depth + 1);
          yield dir(depth + 1);
        }
      },
      getDirectoryHandle: async () => dir(depth),
      getFileHandle: async () => {
        throw new Error('unused');
      },
    });
    const source = new LocalFolderSource('deep', dir(0));
    const found: string[] = [];
    for await (const entry of source.listFiles(controller.signal)) found.push(entry.path);
    expect(found).toEqual([]);
    expect(visited).toBeLessThan(10);
  });

  it('UT-J2-15 a folder being analysed cannot be removed; a second question cancels the first', async () => {
    const { useFolderPrompt } = await import('../../src/library/folderPrompt');
    let release: () => void = () => {};
    setIndexerFactory(() => ({
      index: () => new Promise<void>((resolve) => (release = resolve)),
      dispose: () => {},
    }));
    const running = useLibrary.getState().indexFolder(memorySource('busy', 3));
    await vi.waitFor(() => expect(useLibrary.getState().indexing.status).toBe('indexing'));
    expect(await useLibrary.getState().removeSource('busy')).toBe(false);
    useLibrary.getState().stopIndexing();
    expect(useLibrary.getState().indexing.stopping).toBe(true);
    release();
    await running;

    const nesting = {
      kind: 'contains' as const,
      existing: { id: 'x', kind: 'local-folder' as const, label: 'Photos', createdAt: 0 },
    };
    const first = useFolderPrompt.getState().ask('\\', nesting);
    const second = useFolderPrompt.getState().ask('\\', nesting);
    expect(await first).toBe(false);
    useFolderPrompt.getState().answer(true);
    expect(await second).toBe(true);
  });
});
