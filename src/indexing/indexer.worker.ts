/// <reference lib="webworker" />
import { indexFile } from './indexFile';
import { runPool } from './pool';
import { WORKER_CONCURRENCY, type WorkerRequest, type WorkerResponse } from './protocol';
import { saveIndexResult } from './saveResult';
import { makeThumbnail } from './thumbnail';

// Indexing worker: reads EXIF, fingerprints, builds thumbnails and writes them to IndexedDB,
// off the main thread so the gallery stays responsive.
const scope = self as unknown as DedicatedWorkerGlobalScope;
const post = (message: WorkerResponse) => scope.postMessage(message);

scope.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const { batchId, items } = event.data;
  await runPool(items, WORKER_CONCURRENCY, async (item) => {
    const record = await saveIndexResult(await indexFile(item, makeThumbnail));
    post({ type: 'indexed', batchId, record });
  });
  post({ type: 'batchDone', batchId });
};
