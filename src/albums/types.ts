import type { Layout } from '../editor/types';

/**
 * An album references photos, it never copies them (CLAUDE.md rule 5). A photo is identified by
 * its content fingerprint, so the album survives a re-indexing, a folder picked again or a
 * folder moved elsewhere on the disk (EV-08). `photoId` is only a hint for the last known copy.
 */
export interface AlbumItem {
  fingerprint: string;
  photoId: string;
  addedAt: number;
}

/** Print format of the POC: fixed square 30 × 30 cm (decision J2, EV-05). */
export type AlbumFormat = 'square-30';

/** 2 since J3: optional page layout. A version 1 album is a version 2 album without pages. */
export const ALBUM_SCHEMA_VERSION = 2;

export interface Album {
  id: string;
  /** Bumped on any change of this shape; migrations live in albums/migrations.ts */
  schemaVersion: number;
  title: string;
  format: AlbumFormat;
  createdAt: number;
  updatedAt: number;
  items: AlbumItem[];
  /** Pages of the album, once laid out in the editor (J3) */
  layout?: Layout;
}

/** A favourite follows the photo content, not its path (EV-08). */
export interface FavoriteRecord {
  fingerprint: string;
  createdAt: number;
}

export const ALBUM_TITLE_MAX = 80;
