export type PhotoStatus = 'ok' | 'unsupported' | 'error';

/**
 * A photo as known by the library. The original file is only *referenced* (sourceId + path),
 * never copied (CLAUDE.md rule 5).
 */
export interface PhotoRecord {
  /** Stable id: `${sourceId}|${path}` */
  id: string;
  sourceId: string;
  /** Path relative to the source root, with "/" separators */
  path: string;
  name: string;
  size: number;
  lastModified: number;
  /** Content fingerprint, independent of the path (used later to relink imported albums) */
  fingerprint: string | null;
  /**
   * Capture date as a wall-clock time encoded in UTC (EXIF dates carry no time zone).
   * Always format it with `timeZone: 'UTC'`.
   */
  takenAt: number;
  /** True when no EXIF date was found and the file date was used instead */
  dateEstimated: boolean;
  /** Displayed size, after applying the EXIF orientation */
  width: number;
  height: number;
  orientation: number;
  isPortrait: boolean;
  status: PhotoStatus;
  favorite: boolean;
  indexedAt: number;
}

export type SourceKind = 'local-folder' | 'file-input';

export interface SourceRecord {
  id: string;
  kind: SourceKind;
  label: string;
  /** Only for 'local-folder': the read-only directory handle, kept to ask for access again */
  handle?: FileSystemDirectoryHandle;
  createdAt: number;
}

export type IndexingStatus = 'running' | 'done';

export interface IndexingStateRecord {
  sourceId: string;
  status: IndexingStatus;
  total: number;
  done: number;
  updatedAt: number;
}

export const photoId = (sourceId: string, path: string): string => `${sourceId}|${path}`;
