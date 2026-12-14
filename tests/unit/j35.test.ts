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
