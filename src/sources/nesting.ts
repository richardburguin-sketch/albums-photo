import type { SourceRecord } from '../library/types';
import { LocalFolderSource, type ReadOnlyDirectoryHandle } from './LocalFolderSource';

export interface Nesting {
  /** 'contains': the chosen folder contains a folder already added; 'inside': the reverse */
  kind: 'contains' | 'inside';
  existing: SourceRecord;
}

/**
 * Tells whether a newly chosen folder contains, or sits inside, a folder already in the library
 * (EV-14): its photos would then be listed twice. Uses the read-only `resolve()` of the File
 * System Access API; browsers without it get no warning.
 */
export async function findNesting(
  picked: ReadOnlyDirectoryHandle,
  sources: SourceRecord[],
): Promise<Nesting | null> {
  for (const record of sources) {
    const existing = LocalFolderSource.fromRecord(record);
    if (!existing) continue;
    try {
      if (picked.isSameEntry && (await picked.isSameEntry(existing.handle))) continue;
      if (picked.resolve && (await picked.resolve(existing.handle)))
        return { kind: 'contains', existing: record };
      if (existing.handle.resolve && (await existing.handle.resolve(picked)))
        return { kind: 'inside', existing: record };
    } catch (error) {
      // A folder that cannot be compared (permission gone): no warning for it. Logged, so a
      // missing warning can be diagnosed in the console (A-v041-03)
      console.warn('Ambrea: folder comparison failed', error);
    }
  }
  return null;
}
