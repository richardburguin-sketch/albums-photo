// @vitest-environment node
import { readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import exifr from 'exifr';
import { generateFixtures } from '../../scripts/generate-fixtures.mjs';

// Guards the synthetic photo generator that J1 tests (UT-01 to UT-05, E2E-01) rely on.
describe('synthetic fixtures', () => {
  it('produces JPEGs whose EXIF matches the manifest, plus edge cases', async () => {
    const outDir = path.join(os.tmpdir(), `albums-fixtures-${Date.now()}`);
    const manifest = await generateFixtures({ outDir, count: 12 });

    expect(manifest).toHaveLength(14);
    const withExif = manifest.filter((m) => m.hasExif);
    for (const entry of withExif.slice(0, 4)) {
      const buffer = await readFile(path.join(outDir, entry.file));
      const tags = await exifr.parse(buffer, {
        pick: ['DateTimeOriginal', 'Orientation'],
        translateValues: false,
      });
      expect(tags?.Orientation).toBe(entry.orientation);
      // exifr reads EXIF dates as local time; compare the wall-clock components only
      const d = tags?.DateTimeOriginal as Date;
      const expected = new Date(entry.takenAt as string);
      expect([d.getFullYear(), d.getMonth(), d.getDate(), d.getHours()]).toEqual([
        expected.getUTCFullYear(),
        expected.getUTCMonth(),
        expected.getUTCDate(),
        expected.getUTCHours(),
      ]);
    }
    expect(manifest.some((m) => m.hasExif === false)).toBe(true);
    expect(manifest.some((m) => m.unsupported)).toBe(true);
  }, 60_000);
});
