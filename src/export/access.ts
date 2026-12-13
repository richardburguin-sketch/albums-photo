import { LocalFolderSource } from '../sources/LocalFolderSource';
import { liveSource, registerSource } from '../sources/registry';
import { getDb } from '../storage/db';

/**
 * Asks Chrome again for read access to the folders of the photos to export (after a reload the
 * access may have lapsed). Read access only: never `readwrite` (CLAUDE.md rule 1). Must run
 * from the click on « Exporter », as Chrome only asks during a user gesture.
 */
export async function ensureReadAccess(sourceIds: Iterable<string>): Promise<void> {
  const missing = [...new Set(sourceIds)].filter((id) => !liveSource(id));
  if (missing.length === 0) return;
  const db = await getDb();
  for (const id of missing) {
    const record = await db.get('sources', id);
    const source = record ? LocalFolderSource.fromRecord(record) : null;
    if (source && (await source.requestReadAccess().catch(() => false))) registerSource(source);
  }
}
