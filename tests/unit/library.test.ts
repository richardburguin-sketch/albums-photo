import { indexSource, interruptedIndexings } from '../../src/indexing/controller';
import { InlineIndexer } from '../../src/indexing/InlineIndexer';
import { buildGalleryRows, rowIndexOfPhoto, sortPhotos } from '../../src/library/grouping';
import { photoId, type PhotoRecord } from '../../src/library/types';
import type { PhotoSource, SourceEntry } from '../../src/sources/PhotoSource';
import { getDb } from '../../src/storage/db';

function memorySource(files: File[]): PhotoSource {
  return {
    id: 'mem',
    kind: 'file-input',
    label: 'mem',
    async *listFiles(): AsyncIterable<SourceEntry> {
      for (const file of files) yield { path: `dir/${file.name}`, file };
    },
    getFile: async (path) => files.find((f) => `dir/${f.name}` === path) ?? null,
    hasReadAccess: async () => true,
    requestReadAccess: async () => true,
  };
}

// Content is irrelevant here: files are recorded as "unsupported" but still indexed
const fakeFile = (name: string, content = name, lastModified = 1) =>
  new File([content], name, { lastModified });

describe('indexing controller', () => {
  it('resumes an interrupted indexing without redoing the files already indexed', async () => {
    const files = ['a', 'b', 'c', 'd', 'e'].map((n) => fakeFile(`${n}.heic`));
    const source = memorySource(files);
    const controller = new AbortController();

    const first = await indexSource(source, {
      indexer: new InlineIndexer(),
      batchSize: 2,
      signal: controller.signal,
      onRecords: () => controller.abort(), // "tab closed" after the first batch
    });
    expect(first).toMatchObject({ aborted: true, indexed: 2, total: 5 });
    expect(await interruptedIndexings()).toEqual([
      expect.objectContaining({ sourceId: 'mem', status: 'running', done: 2, total: 5 }),
    ]);

    const second = await indexSource(source, { indexer: new InlineIndexer(), batchSize: 2 });
    expect(second).toMatchObject({ aborted: false, indexed: 3, skipped: 2, total: 5 });
    expect(await interruptedIndexings()).toEqual([]);
    expect(await (await getDb()).count('photos')).toBe(5);

    const third = await indexSource(source, { indexer: new InlineIndexer() });
    expect(third).toMatchObject({ indexed: 0, skipped: 5 });
  });

  it('re-indexes a changed file and keeps its favourite flag', async () => {
    const db = await getDb();
    await indexSource(memorySource([fakeFile('a.heic')]), { indexer: new InlineIndexer() });
    const id = photoId('mem', 'dir/a.heic');
    const stored = (await db.get('photos', id))!;
    await db.put('photos', { ...stored, favorite: true });

    const changed = fakeFile('a.heic', 'new content', 2);
    const summary = await indexSource(memorySource([changed]), { indexer: new InlineIndexer() });
    expect(summary.indexed).toBe(1);
    const updated = (await db.get('photos', id))!;
    expect(updated.lastModified).toBe(2);
    expect(updated.favorite).toBe(true);
  });
});

describe('gallery grouping', () => {
  const photo = (path: string, iso: string): PhotoRecord =>
    ({ id: path, path, takenAt: Date.parse(iso) }) as PhotoRecord;

  it('groups by year then month, most recent first, in rows of N photos', () => {
    const sorted = sortPhotos([
      photo('a', '2023-07-14T10:00:00Z'),
      photo('b', '2024-01-02T10:00:00Z'),
      photo('c', '2023-07-01T10:00:00Z'),
      photo('d', '2023-07-20T10:00:00Z'),
      photo('e', '2023-02-01T10:00:00Z'),
    ]);
    expect(sorted.map((p) => p.path)).toEqual(['b', 'd', 'a', 'c', 'e']);
    const rows = buildGalleryRows(sorted, 2);
    expect(rows.map((r) => (r.kind === 'photos' ? `${r.start}-${r.end}` : r.key))).toEqual([
      'y2024',
      'm2024-0',
      '0-1',
      'y2023',
      'm2023-6',
      '1-3',
      '3-4',
      'm2023-1',
      '4-5',
    ]);
    expect(rows.find((r) => r.key === 'y2023')).toMatchObject({ count: 4 });
    expect(rowIndexOfPhoto(rows, 3)).toBe(6);
  });
});
