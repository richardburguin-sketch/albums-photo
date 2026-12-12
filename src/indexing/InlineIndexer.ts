import type { PhotoRecord } from '../library/types';
import { indexFile, type IndexInput, type ThumbnailMaker } from './indexFile';
import type { Indexer } from './indexer';
import { runPool } from './pool';
import { WORKER_CONCURRENCY } from './protocol';
import { saveIndexResult } from './saveResult';

/** Same work on the current thread: used by unit tests (no Worker in jsdom). */
export class InlineIndexer implements Indexer {
  constructor(private readonly makeThumbnail?: ThumbnailMaker) {}

  async index(items: IndexInput[], onRecord: (record: PhotoRecord) => void): Promise<void> {
    await runPool(items, WORKER_CONCURRENCY, async (item) => {
      onRecord(await saveIndexResult(await indexFile(item, this.makeThumbnail)));
    });
  }

  dispose(): void {}
}
