import type { PhotoRecord } from '../library/types';
import type { IndexInput } from './indexFile';

export type WorkerRequest = { type: 'index'; batchId: number; items: IndexInput[] };

export type WorkerResponse =
  | { type: 'indexed'; batchId: number; record: PhotoRecord }
  | { type: 'batchDone'; batchId: number };

/** Files decoded at the same time inside the worker. */
export const WORKER_CONCURRENCY = 4;
