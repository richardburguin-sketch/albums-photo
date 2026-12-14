import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

// SMOKE-01 to SMOKE-03: automated part of the 2-minute go-live check (harnais § 3).
// The photo count and the « coups de cœur » live in the user's browser and stay a manual check.
const { version } = JSON.parse(readFileSync('package.json', 'utf8')) as { version: string };

test('SMOKE-01: the deployed app opens, in French, with the expected version', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const response = await page.goto('./');
  expect(response?.ok()).toBe(true);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Votre premier album vous attend.',
  );
  await expect(page.locator('footer')).toContainText(`Version ${version}`);
  expect(errors).toEqual([]);
});

test('SMOKE-02: language switch works and is kept after reload', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('radio', { name: 'Anglais' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Your first album is waiting.');
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Your first album is waiting.');
});

test('SMOKE-03: no request leaves the application origin', async ({ page, baseURL }) => {
  const origin = new URL(baseURL!).origin;
  const external: string[] = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.protocol.startsWith('http') && url.origin !== origin) external.push(request.url());
  });
  await page.goto('./');
  await page.waitForLoadState('networkidle');
  expect(external).toEqual([]);
});
