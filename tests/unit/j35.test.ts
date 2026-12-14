import { IdbCopyStore, type CopyStore } from '../../src/sources/copyStore';
import { copyPath, DevicePhotosSource } from '../../src/sources/DevicePhotosSource';
import {
  durationParts,
  estimateSeconds,
  remainingSeconds,
  rememberRate,
  storedRate,
  DEFAULT_RATE,
} from '../../src/indexing/estimate';
import { formatBytes, formatDuration } from '../../src/i18n/format';
import { isScreenshot, isScreenshotRecord } from '../../src/library/screenshots';
import { filterPhotos, isHidden } from '../../src/library/store';
import type { PhotoRecord } from '../../src/library/types';
import { buildBackup, parseBackup } from '../../src/albums/backup';
import { favoritesOfPeriod } from '../../src/albums/AlbumDialogs';
import { autoFill } from '../../src/editor/layout';

/** In memory: jsdom's File does not survive fake-indexeddb's cloning with its content */
class MemoryCopyStore implements CopyStore {
  files = new Map<string, File>();
  async has(id: string, path: string) {
    return this.files.has(`${id}|${path}`);
  }
  async put(id: string, path: string, file: File) {
    this.files.set(`${id}|${path}`, file);
  }
  async get(id: string, path: string) {
    return this.files.get(`${id}|${path}`) ?? null;
  }
  async *list(id: string) {
    for (const [key, file] of this.files)
      if (key.startsWith(`${id}|`)) yield { path: key.slice(id.length + 1), file };
  }
  async removeAll(id: string) {
    for (const key of [...this.files.keys()]) if (key.startsWith(`${id}|`)) this.files.delete(key);
  }
}

const photo = (name: string, content = name, lastModified = 1_700_000_000_000) =>
  new File([content], name, { lastModified, type: 'image/jpeg' });

async function listed(source: DevicePhotosSource) {
  const entries: { path: string; file: File }[] = [];
  for await (const entry of source.listFiles()) entries.push(entry);
  return entries;
}

describe('J3.5 – photos chosen on the phone (D-21, EV-23)', () => {
  it('UT-J35-01 copies each chosen photo once, keeping its name and date', async () => {
    const source = new DevicePhotosSource(new MemoryCopyStore());
    expect(source.addFiles([photo('IMG_1.jpg'), photo('IMG_2.jpg'), photo('notes.txt')])).toEqual({
      added: 2,
      unsupported: 0,
    });
    let entries = await listed(source);
    expect(entries.map((e) => e.file.name).sort()).toEqual(['IMG_1.jpg', 'IMG_2.jpg']);
    expect(entries.every((e) => e.file.lastModified === 1_700_000_000_000)).toBe(true);

    // The same photo chosen again: same path, still two copies
    source.addFiles([photo('IMG_1.jpg')]);
    entries = await listed(source);
    expect(entries).toHaveLength(2);
    expect(await (await source.getFile(copyPath(photo('IMG_1.jpg'))))?.text()).toBe('IMG_1.jpg');
  });

  it('UT-J35-02 leaves aside the formats it cannot show yet, and frees the space on removal', async () => {
    // The IndexedDB fallback (no OPFS): list and removal by source
    const source = new DevicePhotosSource(new IdbCopyStore());
    expect(source.addFiles([photo('IMG_3.HEIC'), photo('IMG_4.jpg')])).toEqual({
      added: 1,
      unsupported: 1,
    });
    expect(await listed(source)).toHaveLength(1);
    await source.removeCopies();
    expect(await listed(source)).toHaveLength(0);
    expect(await source.getFile(copyPath(photo('IMG_4.jpg')))).toBeNull();
  });

  it('UT-J35-03 two photos with the same name but different content do not overwrite each other', async () => {
    const source = new DevicePhotosSource(new MemoryCopyStore());
    source.addFiles([photo('IMG_1.jpg', 'a', 1), photo('IMG_1.jpg', 'bb', 2)]);
    expect((await listed(source)).map((e) => e.file.size).sort()).toEqual([1, 2]);
  });
});

describe('J3.5 – time estimate (EV-24)', () => {
  beforeEach(() => localStorage.clear());

  it('UT-J35-04 estimates from the remembered speed, then from the measured one', () => {
    expect(storedRate()).toBe(DEFAULT_RATE);
    expect(estimateSeconds(30)).toBe(Math.ceil(30 / DEFAULT_RATE));
    // Too short a measure is ignored
    rememberRate(3, 500);
    expect(storedRate()).toBe(DEFAULT_RATE);
    rememberRate(100, 10_000);
    expect(storedRate()).toBe(10);
    // Before 6 photos, the remembered speed; then the speed of this analysis
    expect(remainingSeconds(100, 2, 1000)).toBe(10);
    expect(remainingSeconds(100, 20, 10_000)).toBe(50);
    expect(remainingSeconds(0, 20, 10_000)).toBe(0);
  });

  it('UT-J35-05 rounds durations and sizes for a non-technical reader', () => {
    expect(durationParts(3)).toEqual({ unit: 's', value: 5 });
    expect(durationParts(42)).toEqual({ unit: 's', value: 45 });
    expect(durationParts(150)).toEqual({ unit: 'min', value: 3 });
    expect(durationParts(3900)).toEqual({ unit: 'h', value: 1, minutes: 5 });
    expect(formatDuration({ unit: 's', value: 20 }, 'fr')).toMatch(/^20\s+s$/);
    expect(formatDuration({ unit: 'min', value: 3 }, 'en')).toMatch(/^3\s+min$/);
    expect(formatBytes(85_400_000, 'fr')).toMatch(/^85\sMo$/);
    expect(formatBytes(1_200_000_000, 'en')).toBe('1.2 GB');
  });
});

describe('J3.5 – hidden photos (D-23, EV-22)', () => {
  const record = (over: Partial<PhotoRecord>): PhotoRecord => ({
    id: `s|${over.name}`,
    sourceId: 's',
    path: over.name ?? '',
    name: 'IMG.jpg',
    size: 1,
    lastModified: 1,
    fingerprint: `f-${over.name}`,
    takenAt: 0,
    dateEstimated: false,
    width: 4000,
    height: 3000,
    orientation: 1,
    isPortrait: false,
    status: 'ok',
    favorite: false,
    indexedAt: 0,
    ...over,
  });

  it('UT-J35-06 finds screen captures by name, or by screen shape without a camera', () => {
    expect(isScreenshot({ name: 'Screenshot_20240512-101010.png', width: 1, height: 1 })).toBe(
      true,
    );
    expect(isScreenshot({ name: "Capture d'écran 2024-05-12.png", width: 1, height: 1 })).toBe(
      true,
    );
    expect(
      isScreenshot({ name: '20240601.png', width: 1080, height: 2400, hasCamera: false }),
    ).toBe(true);
    // A panorama from a camera, a photo without metadata in 4:3, an old record without the flag
    expect(isScreenshot({ name: 'PANO.jpg', width: 6000, height: 2000, hasCamera: true })).toBe(
      false,
    );
    expect(
      isScreenshot({ name: 'IMG-WA0001.jpg', width: 1600, height: 1200, hasCamera: false }),
    ).toBe(false);
    expect(isScreenshotRecord(record({ name: 'Screenshot_1.png' }))).toBe(true);
    expect(isScreenshotRecord(record({ name: 'old.png', width: 1080, height: 2400 }))).toBe(false);
  });

  it('UT-J35-07 a choice made by hand wins over the automatic one', () => {
    const capture = record({ name: 'Screenshot_1.png', screenshot: true });
    const photo = record({ name: 'IMG_1.jpg', screenshot: false });
    const photos = [capture, photo];
    expect(filterPhotos(photos, 'all').map((p) => p.name)).toEqual(['IMG_1.jpg']);
    expect(filterPhotos(photos, 'hidden').map((p) => p.name)).toEqual(['Screenshot_1.png']);
    const visibility = { 'f-Screenshot_1.png': false, 'f-IMG_1.jpg': true };
    expect(isHidden(capture, visibility)).toBe(false);
    expect(filterPhotos(photos, 'all', visibility).map((p) => p.name)).toEqual([
      'Screenshot_1.png',
    ]);
  });

  it('UT-J35-08 the backup keeps the hidden photos, and reads only valid entries', () => {
    const ok = 'a'.repeat(64);
    const text = JSON.stringify({
      ...buildBackup([], [], new Date(0), { [ok]: true }),
      visibility: { [ok]: true, nope: true, ['b'.repeat(64)]: 'yes' },
    });
    expect(parseBackup(text).visibility).toEqual({ [ok]: true });
  });
});

describe('J3.5 – favourites in the automatic layout (D-19, EV-25)', () => {
  it('UT-J35-09 a favourite goes on the cover, the others on a full page, never in a grid', () => {
    const photos = Array.from({ length: 12 }, (_, i) => ({
      fingerprint: `p${String(i).padStart(2, '0')}`,
      takenAt: i,
      favorite: i === 3 || i === 6 || i === 9,
    }));
    const { pages } = autoFill(photos);
    expect(pages[0]!.slots[0]!.fingerprint).toBe('p03');
    for (const favorite of ['p06', 'p09']) {
      const page = pages.find((p) => p.slots.some((s) => s?.fingerprint === favorite))!;
      expect(page.template).toBe('single-full');
    }
    // Every photo placed once, an even number of inside pages
    const placed = pages.flatMap((p) => p.slots.filter(Boolean).map((s) => s!.fingerprint));
    expect(placed.sort()).toEqual(photos.map((p) => p.fingerprint));
    expect((pages.length - 1) % 2).toBe(0);
    // Without favourites, the first photo is on the cover, as before
    expect(
      autoFill(photos.map((p) => ({ ...p, favorite: false }))).pages[0]!.slots[0]!.fingerprint,
    ).toBe('p00');
  });

  it('UT-J35-10 « Ajouter mes coups de cœur de cette période » takes only the favourites of those months', () => {
    const day = (iso: string) => Date.parse(`${iso}T12:00:00Z`);
    const photo = (name: string, iso: string, favorite: boolean): PhotoRecord => ({
      id: `s|${name}`,
      sourceId: 's',
      path: name,
      name,
      size: 1,
      lastModified: 1,
      fingerprint: name.padEnd(64, '0'),
      takenAt: day(iso),
      dateEstimated: false,
      width: 4000,
      height: 3000,
      orientation: 1,
      isPortrait: false,
      status: 'ok',
      favorite,
      indexedAt: 0,
    });
    const photos = [
      photo('a', '2024-06-30', true),
      photo('b', '2024-07-01', true),
      photo('c', '2024-08-31', true),
      photo('d', '2024-08-15', false),
      photo('e', '2024-09-01', true),
    ];
    const names = (period: { from: string; to: string }) =>
      favoritesOfPeriod(photos, {}, period).map((p) => p.name);
    expect(names({ from: '2024-07', to: '2024-08' })).toEqual(['b', 'c']);
    // Months given the wrong way round still work; a hidden favourite is left out
    expect(names({ from: '2024-08', to: '2024-07' })).toEqual(['b', 'c']);
    expect(
      favoritesOfPeriod(
        photos,
        { ['b'.padEnd(64, '0')]: true },
        { from: '2024-07', to: '2024-08' },
      ).map((p) => p.name),
    ).toEqual(['c']);
  });
});
