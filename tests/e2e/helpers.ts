import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import type { Locator, Page } from '@playwright/test';

export const FIXTURES_DIR = path.resolve('tests/fixtures/photos');

export interface ManifestEntry {
  file: string;
  takenAt?: string | null;
  hasExif?: boolean;
  unsupported?: boolean;
}

export function readManifest(dir = FIXTURES_DIR): ManifestEntry[] {
  const file = path.join(dir, 'manifest.json');
  if (!existsSync(file)) throw new Error(`No synthetic photos in ${dir}: run "npm run fixtures"`);
  return JSON.parse(readFileSync(file, 'utf8')) as ManifestEntry[];
}

/** Remembers whether a progress bar was ever shown, and its highest value, on each page load. */
export async function trackProgressBar(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const state = { seen: false, max: 0 };
    (window as unknown as { __progress: typeof state }).__progress = state;
    new MutationObserver(() => {
      for (const bar of document.querySelectorAll('[role="progressbar"]')) {
        state.seen = true;
        state.max = Math.max(state.max, Number(bar.getAttribute('aria-valuenow') ?? 0));
      }
    }).observe(document, { subtree: true, childList: true, attributes: true });
  });
}

export function progressState(page: Page): Promise<{ seen: boolean; max: number }> {
  return page.evaluate(
    () => (window as unknown as { __progress: { seen: boolean; max: number } }).__progress,
  );
}

/** Loads a photo folder through the `<input webkitdirectory>` fallback and waits for the end. */
export async function loadFolder(page: Page, dir = FIXTURES_DIR, timeout = 60_000): Promise<void> {
  await page.getByTestId('folder-input').setInputFiles(dir);
  await page
    .getByRole('status')
    .filter({ hasText: /Terminé|Done/ })
    .waitFor({ timeout });
}

/**
 * Scrolls the virtualised gallery from top to bottom and collects the photo count shown in
 * every year and month heading.
 */
export async function collectGroupCounts(
  gallery: Locator,
): Promise<{ years: Record<string, number>; months: Record<string, number>; unknown: number }> {
  const years: Record<string, number> = {};
  const months: Record<string, number> = {};
  let unknown = 0;
  // The count span only holds "<n> photos": keep its digits
  const count = (text: string) => Number(text.replace(/\D/g, ''));
  await gallery.evaluate((el) => (el.scrollTop = 0));
  for (let guard = 0; guard < 500; guard++) {
    for (const heading of await gallery.getByTestId('year-heading').all()) {
      years[(await heading.getAttribute('data-year')) ?? ''] = count(
        await heading.locator('.gallery__count').innerText(),
      );
    }
    for (const heading of await gallery.getByTestId('month-heading').all()) {
      months[(await heading.getAttribute('data-month')) ?? ''] = count(
        await heading.locator('.gallery__count').innerText(),
      );
    }
    for (const heading of await gallery.getByTestId('unknown-heading').all()) {
      unknown = count(await heading.locator('.gallery__count').innerText());
    }
    const atEnd = await gallery.evaluate((el) => {
      const before = el.scrollTop;
      el.scrollTop += el.clientHeight * 0.8;
      return el.scrollTop === before;
    });
    if (atEnd) break;
    await gallery.page().waitForTimeout(30);
  }
  return { years, months, unknown };
}

/** `count` synthetic photos of one year, as the phone's gallery picker would give them. */
export function fixturePhotos(count: number, year = '2024'): string[] {
  const dir = path.join(FIXTURES_DIR, year);
  return readdirSync(dir)
    .filter((name) => name.endsWith('.jpg'))
    .sort()
    .slice(0, count)
    .map((name) => path.join(dir, name));
}

/** « Choisir des photos »: the gallery picker is the hidden photo input */
export async function choosePhotos(page: Page, files: string[]): Promise<void> {
  await page.getByTestId('photos-input').setInputFiles(files);
  await page
    .getByRole('status')
    .filter({ hasText: /Terminé|Done|Tout est à jour/ })
    .waitFor({ timeout: 60_000 });
  await page.getByRole('button', { name: 'OK' }).click();
}
