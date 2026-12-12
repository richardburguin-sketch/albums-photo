import { mkdir, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import { generateFixtures } from '../../scripts/generate-fixtures.mjs';
import { loadFolder } from '../e2e/helpers';

const COUNT = 1000;
const LIMIT_MS = 60_000;

// PERF-01: indexing 1 000 synthetic photos must take less than 60 s (non-blocking CI job)
test('PERF-01 indexes 1 000 synthetic photos in less than 60 s', async ({ page }, testInfo) => {
  test.setTimeout(10 * 60_000);
  const dir = path.join(os.tmpdir(), 'albums-perf-photos');
  await generateFixtures({ outDir: dir, count: COUNT - 2 }); // + 2 edge cases = 1 000 files

  await page.goto('./');
  const started = Date.now();
  await loadFolder(page, dir, 5 * 60_000);
  const elapsedMs = Date.now() - started;

  const result = {
    id: 'PERF-01',
    files: COUNT,
    elapsedMs,
    limitMs: LIMIT_MS,
    passed: elapsedMs < LIMIT_MS,
  };
  await mkdir('perf-results', { recursive: true });
  await writeFile(path.join('perf-results', 'perf-01.json'), JSON.stringify(result, null, 2));
  await testInfo.attach('perf-01.json', {
    body: JSON.stringify(result, null, 2),
    contentType: 'application/json',
  });
  console.log(`PERF-01: ${COUNT} photos indexed in ${(elapsedMs / 1000).toFixed(1)} s`);
  expect(elapsedMs).toBeLessThan(LIMIT_MS);
});
