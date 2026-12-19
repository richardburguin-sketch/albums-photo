import { readFileSync } from 'node:fs';
import path from 'node:path';
import { classifyFileName, detectFormat, readImageSize } from '../../src/indexing/formats';
import {
  decodeHeif,
  heifMemoryBytes,
  isHeif,
  isHeifName,
  readHeifSize,
} from '../../src/indexing/heic';
import { readMetadata } from '../../src/indexing/metadata';

// J4.5 – HEIC / HEIF (D-20, EV-04): synthetic photos made by scripts/generate-heic-fixtures.py
const DIR = path.resolve('tests/fixtures/heic');
const manifest = JSON.parse(readFileSync(path.join(DIR, 'manifest.json'), 'utf8')) as {
  file: string;
  width: number;
  height: number;
  takenAt: string | null;
}[];
const bytesOf = (file: string) => new Uint8Array(readFileSync(path.join(DIR, file)));
const fileOf = (file: string, name = file) =>
  new File([bytesOf(file)], name, { lastModified: Date.UTC(2026, 0, 1) });

describe('Photos HEIC (J4.5)', () => {
  it('UT-HEIC-01 recognises HEIC and HEIF by name and by content, even renamed', () => {
    expect(classifyFileName('IMG_1.HEIC')).toBe('supported');
    expect(isHeifName('vacances.heif')).toBe(true);
    for (const { file } of manifest) {
      expect(isHeif(bytesOf(file))).toBe(true);
      expect(detectFormat(bytesOf(file))).toBe('heif');
    }
    // A JPEG is not taken for a HEIC, and a text starting with « ftyp » neither
    expect(isHeif(new TextEncoder().encode('ftypheic-fake-fixture'))).toBe(false);
  });

  it('UT-HEIC-02 reads the size from the header, turned when an irot box says so', () => {
    for (const { file, width, height } of manifest) {
      expect(readImageSize(bytesOf(file), 'heif')).toEqual({ width, height });
    }
    // A quarter turn (irot angle 1 = 90°): width and height are swapped
    const box = (type: string, payload: number[]) => {
      const size = 8 + payload.length;
      return [0, 0, 0, size, ...[...type].map((c) => c.charCodeAt(0)), ...payload];
    };
    const u32 = (n: number) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
    const header = new Uint8Array([
      ...box('ftyp', [...'heic'].map((c) => c.charCodeAt(0)).concat(u32(0))),
      ...box('ispe', [0, 0, 0, 0, ...u32(4032), ...u32(3024)]),
      ...box('ispe', [0, 0, 0, 0, ...u32(320), ...u32(240)]),
      ...box('irot', [1]),
    ]);
    expect(readHeifSize(header)).toEqual({ width: 3024, height: 4032 });
  });

  it('UT-HEIC-03 takes the capture date and camera from EXIF, without turning the picture twice', async () => {
    const meta = await readMetadata(fileOf('IMG_9001.HEIC'));
    expect(meta.format).toBe('heif');
    expect(meta.dateSource).toBe('exif');
    expect(new Date(meta.takenAt).toISOString()).toBe('2025-07-14T10:30:00.000Z');
    expect(meta.hasCamera).toBe(true);
    expect(meta.orientation).toBe(1);
    expect([meta.width, meta.height]).toEqual([800, 600]);
    const portrait = await readMetadata(fileOf('IMG_9002.heic'));
    expect(portrait.isPortrait).toBe(true);
    // No EXIF date: the date of the file, flagged as estimated
    expect((await readMetadata(fileOf('vacances.heif'))).dateEstimated).toBe(true);
  });

  it('UT-HEIC-04 decodes a HEIC into pixels with libheif (the browser cannot)', async () => {
    const picture = await decodeHeif(fileOf('IMG_9001.HEIC'));
    expect([picture.width, picture.height]).toEqual([800, 600]);
    expect(picture.data.length).toBe(800 * 600 * 4);
    // Bottom-right pixel: the amber background of the synthetic photo (HEVC is lossy)
    const [r, g, b, a] = picture.data.slice(-4);
    expect(Math.abs(r! - 232)).toBeLessThan(20);
    expect(Math.abs(g! - 163)).toBeLessThan(20);
    expect(Math.abs(b! - 61)).toBeLessThan(25);
    expect(a).toBe(255);
  }, 30_000);

  it('UT-HEIC-05 a broken HEIC is refused, without freezing', async () => {
    const broken = new File([bytesOf('IMG_9001.HEIC').slice(0, 2000)], 'IMG_9001.HEIC');
    await expect(decodeHeif(broken)).rejects.toThrow();
  }, 30_000);

  it('UT-HEIC-06 a portrait turned in the file (irot) comes out standing, turned once', async () => {
    const meta = await readMetadata(fileOf('IMG_9003.HEIC'));
    expect([meta.width, meta.height, meta.orientation]).toEqual([600, 800, 1]);
    const picture = await decodeHeif(fileOf('IMG_9003.HEIC'));
    expect([picture.width, picture.height]).toEqual([600, 800]);
    // The red corner, top left of the stored pixels, is top right once turned (90° clockwise)
    const at = (x: number, y: number) => {
      const i = (y * picture.width + x) * 4;
      return [picture.data[i]!, picture.data[i + 1]!, picture.data[i + 2]!];
    };
    const [r, g] = at(picture.width - 20, 20);
    expect(r).toBeGreaterThan(180);
    expect(g).toBeLessThan(90);
    expect(at(20, 20)[1]).toBeGreaterThan(180);
  }, 30_000);

  it('UT-HEIC-07 decoding many HEIC does not fill the memory (review of PR #37)', async () => {
    await decodeHeif(fileOf('IMG_9001.HEIC'));
    const before = await heifMemoryBytes();
    for (let i = 0; i < 800; i++) await decodeHeif(fileOf('IMG_9001.HEIC'));
    // A leak of one copy of the file per decoding would add about 18 MB here
    expect((await heifMemoryBytes()) - before).toBeLessThan(4_000_000);
  }, 60_000);
});
