import { indexSource, interruptedIndexings } from '../../src/indexing/controller';
import { InlineIndexer } from '../../src/indexing/InlineIndexer';
import { buildGalleryRows, rowIndexOfPhoto, sortPhotos } from '../../src/library/grouping';
import { migrateDates } from '../../src/library/store';
import { viewerPosition } from '../../src/library/PhotoViewer';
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

// A-01 (functional campaign of 12/12/2026): photos without a reliable date
describe('unknown dates', () => {
  const photo = (path: string, iso: string, dateEstimated = false): PhotoRecord =>
    ({ id: path, path, takenAt: Date.parse(iso), dateEstimated }) as PhotoRecord;

  it('puts photos dated from the file only in an "unknown date" group at the end', () => {
    const sorted = sortPhotos([
      photo('copied', '2026-12-12T10:00:00Z', true),
      photo('old', '2015-02-26T20:14:19Z'),
      photo('recent', '2024-05-01T10:00:00Z'),
    ]);
    expect(sorted.map((p) => p.path)).toEqual(['recent', 'old', 'copied']);
    const rows = buildGalleryRows(sorted, 4);
    expect(rows.map((r) => r.key)).toEqual([
      'y2024',
      'm2024-4',
      'p0',
      'y2015',
      'm2015-1',
      'p1',
      'unknown',
      'p2',
    ]);
    expect(rows.find((r) => r.kind === 'unknown')).toMatchObject({ count: 1 });
    // No 2026 heading made of copy dates
    expect(rows.some((r) => r.key === 'y2026')).toBe(false);
  });

  it('re-dates the records of an existing library from their file names, once', () => {
    const records = [
      { ...photo('a', '2026-12-12T10:00:00Z', true), name: 'IMG-20220609-WA0000.jpg' },
      { ...photo('b', '2026-12-12T10:00:00Z', true), name: 'DSC_1728.JPG' },
      { ...photo('c', '2019-03-01T10:00:00Z'), name: 'IMG_0001.jpg' },
    ] as PhotoRecord[];
    const changed = migrateDates(records);
    expect(changed).toHaveLength(3);
    expect(records[0]).toMatchObject({
      takenAt: Date.UTC(2022, 5, 9),
      dateEstimated: false,
      dateSource: 'filename',
    });
    expect(records[1]).toMatchObject({ dateEstimated: true, dateSource: 'file' });
    expect(records[2]).toMatchObject({ dateEstimated: false, dateSource: 'exif' });
    expect(migrateDates(records)).toHaveLength(0);
  });
});

// A-05: the viewer counts displayable photos only
describe('viewer position', () => {
  const p = (id: string, status: PhotoRecord['status']) => ({ id, status }) as PhotoRecord;
  it('ignores unsupported files in "n / total"', () => {
    const photos = [p('a', 'ok'), p('heic', 'unsupported'), p('b', 'ok'), p('c', 'ok')];
    expect(viewerPosition(photos, 2)).toEqual({ index: 2, total: 3 });
    expect(viewerPosition(photos, 1)).toBeNull();
  });
});

// A-07: the "resume" banner counts the photos saved after the last state save
describe('interrupted indexing banner', () => {
  it('counts every photo already in the library, not only the last saved batch', async () => {
    const { useLibrary } = await import('../../src/library/store');
    const db = await getDb();
    await db.put('indexingState', {
      sourceId: 'cut',
      status: 'running',
      total: 10,
      done: 2,
      updatedAt: 1,
    });
    for (const name of ['a', 'b', 'c']) {
      await db.put('photos', {
        id: photoId('cut', name),
        sourceId: 'cut',
        path: name,
        name,
        takenAt: 1,
        dateEstimated: false,
        dateSource: 'exif',
        status: 'ok',
      } as PhotoRecord);
    }
    await useLibrary.getState().load();
    expect(useLibrary.getState().interrupted).toEqual([
      expect.objectContaining({ sourceId: 'cut', done: 3, total: 10 }),
    ]);
  });
});
