// @vitest-environment node
import { readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { generateFixtures } from '../../scripts/generate-fixtures.mjs';
import { fingerprint } from '../../src/indexing/fingerprint';
import { classifyFileName, detectFormat } from '../../src/indexing/formats';
import { indexFile } from '../../src/indexing/indexFile';
import { readMetadata, wallClockToUtc } from '../../src/indexing/metadata';

interface ManifestEntry {
  file: string;
  takenAt?: string | null;
  width?: number;
  height?: number;
  orientation?: number;
  hasExif?: boolean;
  unsupported?: boolean;
}

const outDir = path.join(os.tmpdir(), `albums-indexing-${process.pid}-${Date.now()}`);
let manifest: ManifestEntry[] = [];
const FILE_DATE = Date.UTC(2025, 4, 17, 10, 30);

async function fixtureFile(entry: ManifestEntry, name?: string): Promise<File> {
  const buffer = await readFile(path.join(outDir, entry.file));
  return new File([buffer], name ?? path.basename(entry.file), { lastModified: FILE_DATE });
}
const find = (predicate: (e: ManifestEntry) => boolean): ManifestEntry => {
  const entry = manifest.find(predicate);
  if (!entry) throw new Error('fixture not found');
  return entry;
};

beforeAll(async () => {
  manifest = (await generateFixtures({ outDir, count: 40 })) as ManifestEntry[];
}, 60_000);

describe('indexing', () => {
  it('UT-01 reads date, orientation, width and height of a complete JPEG', async () => {
    const entry = find((e) => e.hasExif === true && e.orientation === 1);
    const meta = await readMetadata(await fixtureFile(entry));
    expect(meta.format).toBe('jpeg');
    expect(meta.takenAt).toBe(Date.parse(entry.takenAt as string));
    expect(meta.dateEstimated).toBe(false);
    expect(meta.orientation).toBe(1);
    expect([meta.width, meta.height]).toEqual([entry.width, entry.height]);
    expect(meta.isPortrait).toBe((entry.height ?? 0) > (entry.width ?? 0));
  });

  it('UT-02 falls back to the file date for a photo without EXIF, flagged as estimated', async () => {
    const entry = find((e) => e.hasExif === false);
    const file = await fixtureFile(entry);
    const meta = await readMetadata(file);
    expect(meta.dateEstimated).toBe(true);
    expect(meta.takenAt).toBe(wallClockToUtc(new Date(FILE_DATE)));
    expect([meta.width, meta.height]).toEqual([1200, 900]);

    const { record } = await indexFile({ sourceId: 's', path: entry.file, file });
    expect(record.status).toBe('ok');
    expect(record.dateEstimated).toBe(true);
  });

  it('UT-03 swaps width and height for EXIF orientation 6 or 8 and classifies it as portrait', async () => {
    const rotated = manifest.filter((e) => e.orientation === 6 || e.orientation === 8);
    expect(rotated.length).toBeGreaterThan(0);
    for (const entry of rotated) {
      const meta = await readMetadata(await fixtureFile(entry));
      expect(meta.orientation).toBe(entry.orientation);
      // Stored landscape, displayed portrait
      expect((entry.width ?? 0) > (entry.height ?? 0)).toBe(true);
      expect([meta.width, meta.height]).toEqual([entry.height, entry.width]);
      expect(meta.isPortrait).toBe(true);
    }
  });

  it('UT-04 fingerprint: same for the same file, different for two files, path-independent', async () => {
    const [a, b] = manifest.filter((e) => e.hasExif);
    const fileA = await fixtureFile(a!);
    const sameContentOtherName = await fixtureFile(a!, 'renamed-copy.jpg');
    const fileB = await fixtureFile(b!);
    const fpA = await fingerprint(fileA);
    expect(fpA).toMatch(/^[0-9a-f]{64}$/);
    expect(await fingerprint(fileA)).toBe(fpA);
    expect(await fingerprint(sameContentOtherName)).toBe(fpA);
    expect(await fingerprint(fileB)).not.toBe(fpA);

    const inFolder1 = await indexFile({ sourceId: 's', path: 'one/IMG.jpg', file: fileA });
    const inFolder2 = await indexFile({ sourceId: 's', path: 'two/x.jpg', file: fileA });
    expect(inFolder1.record.fingerprint).toBe(inFolder2.record.fingerprint);
    expect(inFolder1.record.id).not.toBe(inFolder2.record.id);
  });

  it('UT-04 fingerprint also tells apart files that share their first 64 KB', async () => {
    const head = new Uint8Array(200 * 1024);
    const other = head.slice();
    other[other.length - 1] = 1;
    expect(await fingerprint(new Blob([head]))).not.toBe(await fingerprint(new Blob([other])));
  });

  it('UT-05 reports RAW and unknown content as unsupported, without crashing', async () => {
    const rawEntry = find((e) => e.unsupported === true);
    const raw = await fixtureFile(rawEntry);
    expect(classifyFileName(raw.name)).toBe('unsupported');
    const rawResult = await indexFile({ sourceId: 's', path: rawEntry.file, file: raw });
    expect(rawResult.record.status).toBe('unsupported');
    expect(rawResult.thumbnail).toBeNull();

    // A RAW file renamed to .jpg is recognised by its content, not its name
    const disguised = new File([await raw.arrayBuffer()], 'disguised.jpg', { lastModified: 0 });
    expect(detectFormat(new Uint8Array(await disguised.arrayBuffer()))).toBeNull();
    expect((await indexFile({ sourceId: 's', path: 'd.jpg', file: disguised })).record.status).toBe(
      'unsupported',
    );

    // A broken thumbnail step marks the photo as unreadable instead of stopping the indexing
    const jpeg = await fixtureFile(find((e) => e.hasExif === true));
    const broken = await indexFile({ sourceId: 's', path: 'b.jpg', file: jpeg }, () =>
      Promise.reject(new Error('decode failed')),
    );
    expect(broken.record.status).toBe('error');
  });

  it('ignores non-photo and hidden files', () => {
    expect(classifyFileName('manifest.json')).toBe('ignored');
    expect(classifyFileName('.DS_Store')).toBe('ignored');
    expect(classifyFileName('Thumbs.db')).toBe('ignored');
    expect(classifyFileName('IMG_1.JPG')).toBe('supported');
    // Shown since 0.8 (J4.5, D-20)
    expect(classifyFileName('IMG_1.HEIC')).toBe('supported');
    expect(classifyFileName('IMG_1.heif')).toBe('supported');
    expect(classifyFileName('IMG_1.CR2')).toBe('unsupported');
  });
});
