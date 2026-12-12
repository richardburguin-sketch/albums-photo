import '@testing-library/jest-dom/vitest';
import 'fake-indexeddb/auto';
import { IDBFactory } from 'fake-indexeddb';
import { closeDbForTests } from '../src/storage/db';

// Fresh, empty IndexedDB for every test (jsdom has none: fake-indexeddb stands in)
beforeEach(async () => {
  await closeDbForTests();
  globalThis.indexedDB = new IDBFactory();
});
