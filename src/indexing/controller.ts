import type { IndexingStateRecord, PhotoRecord } from '../library/types';
import type { PhotoSource, SourceEntry } from '../sources/PhotoSource';
import { getDb } from '../storage/db';
import type { IndexInput } from './indexFile';
import type { Indexer } from './indexer';

export interface IndexingProgress {
  /** 'scanning' while files are being listed, then 'indexing' */
  phase: 'scanning' | 'indexing';
  done: number;
  total: number;
  /** Files to analyse in this run (new or changed), known once the listing is over (EV-24) */
  todo?: number;
  /** Files analysed so far in this run */
  processed?: number;
}

export interface IndexingSummary {
  total: number;
  indexed: number;
  /** Displayable photos among the indexed files */
  added: number;
  skipped: number;
  aborted: boolean;
  /** Folders that could not be read and were skipped (A-02) */
  skippedFolders?: number;
}

export interface IndexingOptions {
  indexer: Indexer;
  onProgress?: (progress: IndexingProgress) => void;
  onRecords?: (records: PhotoRecord[]) => void;
  signal?: AbortSignal;
  batchSize?: number;
}

/** A file must be (re)indexed if it is new or changed since the last indexing. */
export function needsIndexing(entry: SourceEntry, known: PhotoRecord | undefined): boolean {
  return !known || known.size !== entry.file.size || known.lastModified !== entry.file.lastModified;
}

async function saveState(state: IndexingStateRecord): Promise<void> {
  await (await getDb()).put('indexingState', state);
}

/**
 * Indexes a source. Files already indexed (same path, size and date) are skipped, so an
 * interrupted indexing resumes where it stopped. The state is saved as it goes: a state left
 * 'running' at startup means the previous indexing was interrupted.
 */
export async function indexSource(
  source: PhotoSource,
  { indexer, onProgress, onRecords, signal, batchSize = 24 }: IndexingOptions,
): Promise<IndexingSummary> {
  onProgress?.({ phase: 'scanning', done: 0, total: 0 });
  const entries: SourceEntry[] = [];
  for await (const entry of source.listFiles(signal)) {
    entries.push(entry);
    if (entries.length % 200 === 0) onProgress?.({ phase: 'scanning', done: 0, total: 0 });
    if (signal?.aborted) break;
  }

  // Stopped while listing the files: nothing was indexed, nothing to resume
  if (signal?.aborted) {
    return {
      total: entries.length,
      indexed: 0,
      added: 0,
      skipped: 0,
      aborted: true,
      skippedFolders: source.skippedFolders ?? 0,
    };
  }

  const db = await getDb();
  const known = new Map(
    (await db.getAllFromIndex('photos', 'bySource', source.id)).map((r) => [r.path, r]),
  );
  const todo: IndexInput[] = entries
    .filter((entry) => needsIndexing(entry, known.get(entry.path)))
    .map((entry) => ({
      sourceId: source.id,
      path: entry.path,
      file: entry.file,
      favorite: known.get(entry.path)?.favorite,
    }));

  const total = entries.length;
  let done = total - todo.length;
  const state: IndexingStateRecord = {
    sourceId: source.id,
    status: 'running',
    total,
    done,
    updatedAt: Date.now(),
  };
  await saveState(state);
  onProgress?.({ phase: 'indexing', done, total, todo: todo.length, processed: 0 });

  let indexed = 0;
  let added = 0;
  for (let start = 0; start < todo.length; start += batchSize) {
    if (signal?.aborted) {
      return {
        total,
        indexed,
        added,
        skipped: total - todo.length,
        aborted: true,
        skippedFolders: source.skippedFolders ?? 0,
      };
    }
    const batch: PhotoRecord[] = [];
    await indexer.index(todo.slice(start, start + batchSize), (record) => {
      batch.push(record);
      done++;
      indexed++;
      if (record.status === 'ok') added++;
      onProgress?.({ phase: 'indexing', done, total, todo: todo.length, processed: indexed });
    });
    onRecords?.(batch);
    await saveState({ ...state, done, updatedAt: Date.now() });
  }

  await saveState({ ...state, status: 'done', done, updatedAt: Date.now() });
  return {
    total,
    indexed,
    added,
    skipped: total - todo.length,
    aborted: false,
    skippedFolders: source.skippedFolders ?? 0,
  };
}

/** Sources whose last indexing did not finish (tab closed, browser crashed...). */
export async function interruptedIndexings(): Promise<IndexingStateRecord[]> {
  const states = await (await getDb()).getAll('indexingState');
  return states.filter((state) => state.status === 'running');
}
