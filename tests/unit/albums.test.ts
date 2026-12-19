import { openDB } from 'idb';
import { buildBackup, BackupError, parseBackup } from '../../src/albums/backup';
import {
  cleanTitle,
  resetAlbumsForTests,
  resolveAlbumPhotos,
  useAlbums,
} from '../../src/albums/store';
import {
  favoriteFingerprints,
  filterPhotos,
  photosByFingerprint,
  resetLibraryForTests,
  useLibrary,
} from '../../src/library/store';
import type { PhotoRecord } from '../../src/library/types';
import { closeDbForTests, DB_NAME, getDb } from '../../src/storage/db';

const fp = (n: number) => n.toString(16).padStart(64, '0');

function photo(n: number, extra: Partial<PhotoRecord> = {}): PhotoRecord {
  return {
    id: `s|IMG_${n}.jpg`,
    sourceId: 's',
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

async function seed(photos: PhotoRecord[]) {
  const db = await getDb();
  const tx = db.transaction('photos', 'readwrite');
  await Promise.all([...photos.map((p) => tx.store.put(p)), tx.done]);
  await useLibrary.getState().load();
}

beforeEach(() => {
  resetLibraryForTests();
  resetAlbumsForTests();
});

describe('albums', () => {
  // UT-J2-01
  it('creates, renames and deletes an album, with a clean, non-empty title', async () => {
    const { create, rename, remove } = useAlbums.getState();
    expect(await create('   ')).toBeNull();
    const album = (await create('  Noël   2026  '))!;
    expect(album).toMatchObject({ title: 'Noël 2026', format: 'square-30', schemaVersion: 2 });
    expect(cleanTitle('x'.repeat(200))).toHaveLength(80);

    await rename(album.id, 'Noël en famille');
    expect(useAlbums.getState().albums[0]!.title).toBe('Noël en famille');
    // Persisted
    expect((await (await getDb()).get('albums', album.id))!.title).toBe('Noël en famille');

    await remove(album.id);
    expect(useAlbums.getState().albums).toEqual([]);
    expect(await (await getDb()).count('albums')).toBe(0);
  });

  // UT-J2-02
  it('adds photos by reference, without duplicates and without unsupported files', async () => {
    const { create, addPhotos, removePhoto } = useAlbums.getState();
    const album = (await create('Vacances'))!;
    const heic = photo(9, { status: 'unsupported', fingerprint: null });
    expect(await addPhotos(album.id, [photo(1), photo(2), heic])).toEqual({
      added: 2,
      duplicates: 0,
    });
    expect(await addPhotos(album.id, [photo(2), photo(3)])).toEqual({ added: 1, duplicates: 1 });
    const stored = useAlbums.getState().albums[0]!;
    expect(stored.items.map((i) => i.fingerprint)).toEqual([fp(1), fp(2), fp(3)]);
    // Only a reference: no image data in the album (rule 5)
    expect(JSON.stringify(stored)).not.toMatch(/blob|base64/);

    await removePhoto(album.id, fp(2));
    expect(useAlbums.getState().albums[0]!.items).toHaveLength(2);
  });

  // UT-J2-03
  it('counts in how many albums a photo is, and "Jamais utilisées" follows', async () => {
    const photos = [photo(1), photo(2), photo(3)];
    const { create, addPhotos, remove } = useAlbums.getState();
    const a = (await create('A'))!;
    const b = (await create('B'))!;
    await addPhotos(a.id, [photos[0]!, photos[1]!]);
    await addPhotos(b.id, [photos[1]!]);
    const usage = useAlbums.getState().usage;
    expect([usage.get(fp(1)), usage.get(fp(2)), usage.get(fp(3))]).toEqual([1, 2, undefined]);
    expect(filterPhotos(photos, 'unused').map((p) => p.id)).toEqual(['s|IMG_3.jpg']);

    await remove(b.id);
    expect(useAlbums.getState().usage.get(fp(2))).toBe(1);
  });

  // UT-J2-04
  it('keeps favourites and album photos when the index is emptied or the folder moves', async () => {
    await seed([photo(1), photo(2)]);
    await useLibrary.getState().toggleFavorite('s|IMG_1.jpg');
    const album = (await useAlbums.getState().create('Été'))!;
    await useAlbums.getState().addPhotos(album.id, [photo(2)]);

    // The photo index is emptied, then the same files come back from another folder
    const db = await getDb();
    await db.clear('photos');
    resetLibraryForTests();
    await seed([
      photo(1, { id: 'other|2024/IMG_1.jpg', sourceId: 'other', path: '2024/IMG_1.jpg' }),
      photo(2, { id: 'other|2024/IMG_2.jpg', sourceId: 'other', path: '2024/IMG_2.jpg' }),
    ]);
    const photos = useLibrary.getState().photos;
    expect(photos.find((p) => p.fingerprint === fp(1))!.favorite).toBe(true);

    await useAlbums.getState().load();
    const resolved = resolveAlbumPhotos(
      useAlbums.getState().albums[0]!,
      photosByFingerprint(photos),
    );
    expect(resolved.map((p) => p?.id)).toEqual(['other|2024/IMG_2.jpg']);
  });

  // UT-J2-05
  it('migrates a 0.3 database: favourites stored on photos are carried over', async () => {
    await closeDbForTests();
    const v1 = await openDB(DB_NAME, 1, {
      upgrade(db) {
        db.createObjectStore('sources', { keyPath: 'id' });
        db.createObjectStore('photos', { keyPath: 'id' }).createIndex('bySource', 'sourceId');
        db.createObjectStore('thumbnails', { keyPath: 'id' });
        db.createObjectStore('indexingState', { keyPath: 'sourceId' });
      },
    });
    await v1.put('photos', photo(1, { favorite: true }));
    await v1.put('photos', photo(2));
    v1.close();

    const db = await getDb();
    expect((await db.getAll('favorites')).map((f) => f.fingerprint)).toEqual([fp(1)]);
    expect(await db.count('albums')).toBe(0);
    expect(await db.count('photos')).toBe(2);
  });
});

// Review of PR #6 (12/12/2026): fixes covered by tests
describe('review fixes (J2)', () => {
  it('UT-J2-08 the backup keeps favourites whose photo is not in the library right now', async () => {
    await seed([photo(1)]);
    await useLibrary.getState().toggleFavorite('s|IMG_1.jpg');
    await (await getDb()).clear('photos');
    resetLibraryForTests();
    await useLibrary.getState().load();
    expect(useLibrary.getState().photos).toHaveLength(0);
    expect(favoriteFingerprints()).toEqual([fp(1)]);
  });

  it('UT-J2-09 importing an old backup never overwrites a more recent album', async () => {
    const album = (await useAlbums.getState().create('Récent'))!;
    await useAlbums.getState().addPhotos(album.id, [photo(1), photo(2)]);
    const current = useAlbums.getState().albums[0]!;
    const old = { ...current, title: 'Ancien', items: [], updatedAt: current.updatedAt - 1000 };
    const newer = { ...current, title: 'Plus récent', updatedAt: current.updatedAt + 1000 };
    expect(await useAlbums.getState().importAlbums([old])).toBe(0);
    expect(useAlbums.getState().albums[0]!.title).toBe('Récent');
    expect(await useAlbums.getState().importAlbums([newer])).toBe(1);
    expect(useAlbums.getState().albums[0]!.title).toBe('Plus récent');
  });
});

describe('backup', () => {
  const album = {
    id: 'album:1234-abcd',
    schemaVersion: 2,
    title: 'Noël',
    format: 'square-30' as const,
    createdAt: 1,
    updatedAt: 2,
    items: [{ fingerprint: fp(1), photoId: 's|IMG_1.jpg', addedAt: 3 }],
  };

  // UT-J2-06
  it('round-trips albums and favourites, with no photo inside', () => {
    const file = buildBackup([album], [fp(2)], new Date('2026-12-12T20:00:00Z'));
    const parsed = parseBackup(JSON.stringify(file));
    expect(parsed.albums).toEqual([album]);
    expect(parsed.favorites).toEqual([fp(2)]);
  });

  // UT-J2-07 (security review): a forged file cannot inject anything
  it('rejects files that are not Ambrea backups and keeps only known fields', () => {
    expect(() => parseBackup('not json')).toThrow(BackupError);
    expect(() => parseBackup(JSON.stringify({ app: 'other', kind: 'backup' }))).toThrow(
      BackupError,
    );
    expect(() => parseBackup('x'.repeat(11 * 1024 * 1024))).toThrow(BackupError);
    const forged = buildBackup([album], []);
    const bad = (patch: object) => JSON.stringify({ ...forged, albums: [{ ...album, ...patch }] });
    expect(() => parseBackup(bad({ id: '../../etc' }))).toThrow(BackupError);
    expect(() => parseBackup(bad({ items: [{ fingerprint: 'javascript:alert(1)' }] }))).toThrow(
      BackupError,
    );
    expect(() => parseBackup(bad({ title: '   ' }))).toThrow(BackupError);

    const parsed = parseBackup(
      bad({ title: '<img src=x onerror=alert(1)>', extra: 'dropped', __proto__: { polluted: 1 } }),
    );
    // The title stays plain text (React escapes it) and unknown fields are dropped
    expect(parsed.albums[0]!.title).toBe('<img src=x onerror=alert(1)>');
    expect(parsed.albums[0]).not.toHaveProperty('extra');
    // A fingerprint repeated in a forged album is kept once
    const twice = parseBackup(
      bad({ items: [album.items[0], album.items[0], { fingerprint: fp(7) }] }),
    );
    expect(twice.albums[0]!.items.map((i) => i.fingerprint)).toEqual([fp(1), fp(7)]);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });
});

describe('Jeu de recette (EV-44)', () => {
  it('UT-REC-01 the script fingerprints like the app and writes a backup the app reads', async () => {
    const { readdirSync, readFileSync } = await import('node:fs');
    const path = await import('node:path');
    const { buildTestBackup, fingerprintFile } =
      await import('../../scripts/recette/jeu-de-recette.mjs');
    const { fingerprint } = await import('../../src/indexing/fingerprint');
    const { parseBackup } = await import('../../src/albums/backup');
    const dir = path.resolve('tests/fixtures/photos');
    const sub = path.join(dir, '2024');
    const file = path.join(
      sub,
      readdirSync(sub).find((name) => /\.jpe?g$/i.test(name))!,
    );
    const bytes = readFileSync(file);
    expect(await fingerprintFile(file)).toBe(await fingerprint(new Blob([bytes])));
    // A file larger than two samples: the end of the file counts too
    const { mkdtempSync, writeFileSync } = await import('node:fs');
    const { tmpdir } = await import('node:os');
    const big = path.join(mkdtempSync(path.join(tmpdir(), 'ambrea-')), 'grande.jpg');
    const data = new Uint8Array(300_000).map((_, i) => (i * 7919) % 251);
    writeFileSync(big, data);
    expect(await fingerprintFile(big)).toBe(await fingerprint(new Blob([data])));
    const backup = parseBackup(
      JSON.stringify(await buildTestBackup(dir, new Date('2026-12-19T12:00:00Z'))),
    );
    expect(backup.albums.map((a) => a.title)).toContain('Test – album vide');
    expect(backup.albums[0]!.items.length).toBeGreaterThan(4);
    expect(backup.albums.find((a) => a.id === 'album:test-long')!.title.length).toBe(60);
    expect(backup.favorites).toEqual([]);
  });
});
