import { photoId, type PhotoRecord } from '../library/types';
import { fingerprint } from './fingerprint';
import { classifyFileName } from './formats';
import { fallbackDate, readMetadata } from './metadata';
import { isScreenshot } from '../library/screenshots';

export interface IndexInput {
  sourceId: string;
  path: string;
  file: File;
  /** Favourite flag of a previous version of this record, kept when a changed file is re-indexed */
  favorite?: boolean;
}

export interface IndexOutput {
  record: PhotoRecord;
  thumbnail: Blob | null;
}

export type ThumbnailMaker = (file: Blob, record: PhotoRecord) => Promise<Blob>;

/**
 * Indexes one file: metadata, fingerprint and (in the browser) thumbnail.
 * Never throws: an unsupported or broken file becomes a record with a non-'ok' status (UT-05).
 */
export async function indexFile(
  input: IndexInput,
  makeThumbnail?: ThumbnailMaker,
): Promise<IndexOutput> {
  const { sourceId, path, file } = input;
  const base: PhotoRecord = {
    id: photoId(sourceId, path),
    sourceId,
    path,
    name: file.name,
    size: file.size,
    lastModified: file.lastModified,
    fingerprint: null,
    ...fallbackDate(file),
    width: 0,
    height: 0,
    orientation: 1,
    isPortrait: false,
    status: 'unsupported',
    favorite: input.favorite ?? false,
    indexedAt: Date.now(),
  };

  try {
    base.fingerprint = await fingerprint(file);
    if (classifyFileName(file.name) !== 'supported') return { record: base, thumbnail: null };
    const meta = await readMetadata(file);
    if (!meta.format) return { record: base, thumbnail: null };
    const record: PhotoRecord = {
      ...base,
      takenAt: meta.takenAt,
      dateEstimated: meta.dateEstimated,
      dateSource: meta.dateSource,
      width: meta.width,
      height: meta.height,
      orientation: meta.orientation,
      isPortrait: meta.isPortrait,
      status: 'ok',
    };
    record.screenshot = isScreenshot({ ...record, hasCamera: meta.hasCamera });
    if (!makeThumbnail) return { record, thumbnail: null };
    try {
      return { record, thumbnail: await makeThumbnail(file, record) };
    } catch {
      return { record: { ...record, status: 'error' }, thumbnail: null };
    }
  } catch {
    return { record: { ...base, status: 'error' }, thumbnail: null };
  }
}
