import { parseBackup } from '../albums/backup';
import type { Album } from '../albums/types';

/** One album as kept online (table `albums`, one row per album and owner) */
export interface RemoteAlbum {
  id: string;
  data: unknown;
  schema_version: number;
  updated_at: number;
  deleted: boolean;
}

export interface SyncPlan {
  /** Newer online: written here (another device changed them) */
  pull: Album[];
  /** Newer here, or not online yet: sent */
  push: Album[];
  /** Deleted on another device after their last change here: removed here too */
  removeHere: string[];
  /** Deleted here since the last sync: marked deleted online (never erased, D-41) */
  markDeleted: string[];
}

/**
 * Reads an album that comes from the server like a backup: the same checks (sizes, ids,
 * fingerprints), so a damaged or forged row never reaches the screen. null when refused.
 */
export function readRemoteAlbum(row: RemoteAlbum): Album | null {
  try {
    const file = parseBackup(
      JSON.stringify({
        app: 'ambrea',
        kind: 'backup',
        schemaVersion: 2,
        albums: [row.data],
        favorites: [],
      }),
    );
    const album = file.albums[0];
    return album && album.id === row.id ? album : null;
  } catch {
    return null;
  }
}

/**
 * What to exchange with the server (MVP, plusieurs postes). The most recent change wins, album by
 * album, as for a backup. `known` holds the ids that were online at the previous sync: an album
 * known there but missing here was deleted here.
 */
export function planSync(local: Album[], remote: RemoteAlbum[], known: Set<string>): SyncPlan {
  const plan: SyncPlan = { pull: [], push: [], removeHere: [], markDeleted: [] };
  const here = new Map(local.map((a) => [a.id, a]));
  const online = new Map(remote.map((r) => [r.id, r]));
  for (const row of remote) {
    const mine = here.get(row.id);
    if (row.deleted) {
      if (mine && mine.updatedAt <= row.updated_at) plan.removeHere.push(row.id);
      else if (mine) plan.push.push(mine); // changed here after the deletion: it comes back
      continue;
    }
    if (!mine) {
      if (known.has(row.id)) plan.markDeleted.push(row.id);
      else {
        const album = readRemoteAlbum(row);
        if (album) plan.pull.push(album);
      }
      continue;
    }
    if (row.updated_at > mine.updatedAt) {
      const album = readRemoteAlbum(row);
      if (album) plan.pull.push(album);
    } else if (mine.updatedAt > row.updated_at) plan.push.push(mine);
  }
  for (const album of local) if (!online.has(album.id)) plan.push.push(album);
  return plan;
}

/** The row sent for an album */
export function toRow(album: Album): Omit<RemoteAlbum, 'deleted'> & { deleted: false } {
  return {
    id: album.id,
    data: album,
    schema_version: album.schemaVersion,
    updated_at: album.updatedAt,
    deleted: false,
  };
}
