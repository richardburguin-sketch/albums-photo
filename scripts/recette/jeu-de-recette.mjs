#!/usr/bin/env node
// EV-44 – Jeu de recette : fabrique une sauvegarde Ambrea (format « backup » v2) à partir d'un dossier
// de photos, pour charger les mêmes albums « Test » au début de chaque campagne
// (Paramètres > Sauvegarde > Importer). Les photos ne sont ni copiées ni modifiées : le fichier ne
// contient que leurs empreintes (même calcul que src/indexing/fingerprint.ts).
//
//   node scripts/recette/jeu-de-recette.mjs <dossier-photos> [sortie.json]
//
// Albums créés :
//   - « Test – toutes les photos » : toutes les photos du dossier ;
//   - « Test – quelques photos » : les 4 premières ;
//   - « Test – un nom d'album très long, qui remplit la couverture ! » : 60 caractères (A-v079-02) ;
//   - « Test – album vide ».
// Pour repartir des mêmes albums : supprimer les albums « Test » dans l'app, puis importer un
// fichier fraîchement généré (une importation ne retire pas les photos ajoutées entre-temps).
// Pour repartir des mêmes albums : supprimer les albums « Test » dans l'app, puis importer un
// fichier fraîchement généré (une importation ne retire pas les photos ajoutées entre-temps).
import { createHash } from 'node:crypto';
import { open, readdir, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const FINGERPRINT_SAMPLE = 64 * 1024;
const PHOTO = /\.(jpe?g|png|webp|gif|heic|heif)$/i;

/** SHA-256 of (size on 8 bytes, big-endian + first 64 KB + last 64 KB), as in the app */
export async function fingerprintFile(file) {
  const { size } = await stat(file);
  const handle = await open(file, 'r');
  try {
    const head = Buffer.alloc(Math.min(size, FINGERPRINT_SAMPLE));
    await handle.read(head, 0, head.length, 0);
    let tail = Buffer.alloc(0);
    if (size > FINGERPRINT_SAMPLE * 2) {
      tail = Buffer.alloc(FINGERPRINT_SAMPLE);
      await handle.read(tail, 0, FINGERPRINT_SAMPLE, size - FINGERPRINT_SAMPLE);
    }
    const sizeBytes = Buffer.alloc(8);
    sizeBytes.writeBigUInt64BE(BigInt(size));
    return createHash('sha256').update(sizeBytes).update(head).update(tail).digest('hex');
  } finally {
    await handle.close();
  }
}

async function photosIn(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await photosIn(full)));
    else if (PHOTO.test(entry.name)) out.push(full);
  }
  return out.sort();
}

/**
 * `now` must be later than the albums already in the browser: an import only replaces an album
 * that is older than the one in the file (src/albums/store.ts).
 */
export async function buildTestBackup(dir, now = new Date()) {
  const files = await photosIn(dir);
  const fingerprints = [...new Set(await Promise.all(files.map(fingerprintFile)))];
  const time = now.getTime();
  const album = (id, title, prints) => ({
    id: `album:test-${id}`,
    schemaVersion: 2,
    title,
    format: 'square-30',
    createdAt: time,
    updatedAt: time,
    items: prints.map((fingerprint, i) => ({ fingerprint, photoId: '', addedAt: time + i })),
  });
  return {
    app: 'ambrea',
    kind: 'backup',
    schemaVersion: 2,
    exportedAt: now.toISOString(),
    albums: [
      album('toutes', 'Test – toutes les photos', fingerprints),
      album('quelques', 'Test – quelques photos', fingerprints.slice(0, 4)),
      album(
        'long',
        "Test – un nom d'album très long, qui remplit la couverture !",
        fingerprints.slice(0, 6),
      ),
      album('vide', 'Test – album vide', []),
    ],
    // No favourite: the file may be imported on the real library (favourites merge, never undone)
    favorites: [],
    visibility: {},
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [dir, output = 'jeu-de-recette.json'] = process.argv.slice(2);
  if (!dir) {
    console.error('Usage : node scripts/recette/jeu-de-recette.mjs <dossier-photos> [sortie.json]');
    process.exit(1);
  }
  const backup = await buildTestBackup(dir);
  await writeFile(output, JSON.stringify(backup, null, 2) + '\n');
  console.log(
    `${output} : ${backup.albums[0].items.length} photos, ${backup.albums.length} albums`,
  );
}
