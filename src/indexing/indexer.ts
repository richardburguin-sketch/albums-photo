import type { PhotoRecord } from '../library/types';
import type { IndexInput } from './indexFile';
import type { WorkerRequest, WorkerResponse } from './protocol';

/** Indexes batches of files and stores the results in IndexedDB. */
export interface Indexer {
  index(items: IndexInput[], onRecord: (record: PhotoRecord) => void): Promise<void>;
  dispose(): void;
}

/** Default indexer: a Web Worker, so decoding photos never freezes the screen. */
export class WorkerIndexer implements Indexer {
  private readonly worker = new Worker(new URL('./indexer.worker.ts', import.meta.url), {
    type: 'module',
  });
  private nextBatch = 0;

  index(items: IndexInput[], onRecord: (record: PhotoRecord) => void): Promise<void> {
    const batchId = this.nextBatch++;
    return new Promise((resolve, reject) => {
      const onMessage = (event: MessageEvent<WorkerResponse>) => {
        const message = event.data;
        if (message.batchId !== batchId) return;
        if (message.type === 'indexed') onRecord(message.record);
        else {
          cleanup();
          resolve();
        }
      };
      const onError = (event: ErrorEvent) => {
        cleanup();
        reject(new Error(event.message || 'Indexing worker failed'));
      };
      const cleanup = () => {
        this.worker.removeEventListener('message', onMessage);
        this.worker.removeEventListener('error', onError);
      };
      this.worker.addEventListener('message', onMessage);
      this.worker.addEventListener('error', onError);
      const request: WorkerRequest = { type: 'index', batchId, items };
      this.worker.postMessage(request);
    });
  }

  dispose(): void {
    this.worker.terminate();
  }
}
