import type { SourceRecord } from '../library/types';
import { getDb } from '../storage/db';
import { DEVICE_SOURCE_ID, DevicePhotosSource } from './DevicePhotosSource';
import { LocalFolderSource, type ReadOnlyDirectoryHandle } from './LocalFolderSource';
import type { PhotoSource } from './PhotoSource';

/** Sources usable in this page (files readable). A 'file-input' source disappears on reload. */
const live = new Map<string, PhotoSource>();

export function liveSource(id: string): PhotoSource | undefined {
  return live.get(id);
}

export function registerSource(source: PhotoSource): void {
  live.set(source.id, source);
}

export function unregisterSource(id: string): void {
  live.delete(id);
}

export async function saveSource(source: PhotoSource): Promise<SourceRecord> {
  const db = await getDb();
  const existing = await db.get('sources', source.id);
  const record: SourceRecord =
    source instanceof LocalFolderSource
      ? { ...source.toRecord(), createdAt: existing?.createdAt ?? Date.now() }
      : {
          id: source.id,
          kind: source.kind,
          label: source.label,
          createdAt: existing?.createdAt ?? Date.now(),
        };
  await db.put('sources', record);
  registerSource(source);
  return record;
}

/** Reuses the id of a folder already known (same folder picked again), so indexing resumes. */
export async function localFolderSourceFor(
  handle: ReadOnlyDirectoryHandle,
): Promise<LocalFolderSource> {
  const db = await getDb();
  for (const record of await db.getAll('sources')) {
    const known = LocalFolderSource.fromRecord(record);
    if (known && handle.isSameEntry && (await handle.isSameEntry(known.handle))) {
      return new LocalFolderSource(record.id, handle);
    }
  }
  return new LocalFolderSource(`folder:${crypto.randomUUID()}`, handle);
}

/** The source of the photos chosen one by one (D-21): there is only one, created on first use. */
export function deviceSource(): DevicePhotosSource {
  const known = live.get(DEVICE_SOURCE_ID);
  if (known instanceof DevicePhotosSource) return known;
  const source = new DevicePhotosSource();
  registerSource(source);
  return source;
}

/**
 * Restores the sources saved in IndexedDB. Folders whose access is still granted become live;
 * the photos chosen on the phone always are (Ambrea keeps its own copy, D-21).
 */
export async function restoreSources(): Promise<SourceRecord[]> {
  const db = await getDb();
  const records = await db.getAll('sources');
  for (const record of records) {
    if (record.kind === 'device-copy') {
      deviceSource();
      continue;
    }
    const source = LocalFolderSource.fromRecord(record);
    if (source && !live.has(record.id) && (await source.hasReadAccess().catch(() => false))) {
      registerSource(source);
    }
  }
  return records;
}

/** Tests only */
export function clearLiveSourcesForTests(): void {
  live.clear();
}
