import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import {
  collectGroupCounts,
  loadFolder,
  progressState,
  readManifest,
  trackProgressBar,
} from './helpers';

const manifest = readManifest();
const photos = manifest.filter((m) => !m.unsupported);
const datedPhotos = photos.filter((m) => m.takenAt);

function expectedGroups() {
  const years: Record<string, number> = {};
  const months: Record<string, number> = {};
  for (const entry of datedPhotos) {
    const d = new Date(entry.takenAt as string);
    const year = String(d.getUTCFullYear());
    const month = `${year}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
    years[year] = (years[year] ?? 0) + 1;
    months[month] = (months[month] ?? 0) + 1;
  }
  return { years, months };
}

async function lastIndexedAt(page: import('@playwright/test').Page): Promise<number> {
  return page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        const open = indexedDB.open('albums-photo');
        open.onsuccess = () => {
          const request = open.result.transaction('photos').objectStore('photos').getAll();
          request.onsuccess = () => {
            const records = request.result as { indexedAt: number }[];
            resolve(Math.max(...records.map((r) => r.indexedAt)));
            open.result.close();
          };
        };
      }),
  );
}

test.describe('Library', () => {
  test.beforeEach(async ({ page }) => {
    await trackProgressBar(page);
    await page.goto('./');
  });

  test('E2E-01 loads the synthetic folder: progress bar, then gallery by year and month', async ({
    page,
  }) => {
    await loadFolder(page);
    const progress = await progressState(page);
    expect(progress.seen).toBe(true);
    expect(progress.max).toBe(manifest.length);

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ma bibliothèque');
    await expect(page.getByTestId('library-summary')).toHaveText(
      `${photos.length} photos · 1 fichier dans un format non pris en charge`,
    );
    await expect(page.getByRole('status')).toHaveText(/301 nouvelles photos ajoutées/);

    const { years, months, unknown } = await collectGroupCounts(page.getByTestId('gallery'));
    const expected = expectedGroups();
    for (const [year, count] of Object.entries(expected.years))
      expect(years[year], year).toBe(count);
    for (const [month, count] of Object.entries(expected.months)) {
      expect(months[month], month).toBe(count);
    }
    // Every file is in exactly one group: files with no date (no EXIF, no date in the name, and
    // the unsupported file) are under "Date inconnue" at the end, not under their copy date (A-01)
    expect(unknown).toBe(manifest.length - datedPhotos.length);
    expect(Object.values(years).reduce((a, b) => a + b, 0) + unknown).toBe(manifest.length);
    await expect(page.getByTestId('unknown-heading')).toContainText('Date inconnue');
  });

  test('E2E-02 after a reload, the gallery comes from the cache without re-indexing', async ({
    page,
  }) => {
    await loadFolder(page);
    const indexedAt = await lastIndexedAt(page);

    await page.reload();
    await expect(page.getByTestId('library-summary')).toHaveText(
      new RegExp(`^${photos.length} photos`),
    );
    await expect(page.locator('.tile__img').first()).toBeVisible();
    expect((await progressState(page)).seen).toBe(false);
    await expect(page.getByRole('status')).toHaveCount(0);
    expect(await lastIndexedAt(page)).toBe(indexedAt);

    // The large view still works, from the cached thumbnail (the folder must be chosen again
    // for the original with the <input> fallback)
    await page.locator('.tile__img').first().dblclick();
    await expect(page.getByRole('dialog').locator('img')).toHaveAttribute(
      'data-quality',
      'thumbnail',
    );
  });

  test('E2E-14 a RAW file shows an "unsupported format" tile and the rest is indexed', async ({
    page,
  }) => {
    await loadFolder(page);
    // Undated, the file is in the "Date inconnue" group at the end of the gallery (A-01)
    await page.getByTestId('gallery').evaluate((el) => (el.scrollTop = el.scrollHeight));
    const tile = page.getByTestId('unsupported-tile');
    await expect(tile).toHaveCount(1);
    await expect(tile).toContainText('Format non pris en charge');
    await expect(tile).toContainText('APPAREIL.dng');
    await expect(page.getByTestId('library-summary')).toContainText(`${photos.length} photos`);
  });

  test('CT-05 (E2E) large view: original photo, arrows, favourite and Escape', async ({ page }) => {
    await loadFolder(page);
    const firstPhoto = page.locator('.tile__img').first();
    await firstPhoto.dblclick(); // D-18: a click selects
    const dialog = page.getByRole('dialog', { name: 'Photo en grand' });
    await expect(dialog.locator('img')).toHaveAttribute('data-quality', 'original');
    const position = dialog.locator('.viewer__position');
    const start = await position.innerText();
    await page.keyboard.press('ArrowRight');
    await expect(position).not.toHaveText(start);
    await page.keyboard.press('ArrowLeft');
    await expect(position).toHaveText(start);
    await page.keyboard.press('f');
    await expect(dialog.getByRole('button', { name: /Coup de cœur/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await page.getByRole('radio', { name: 'Coups de cœur' }).click();
    await expect(page.getByTestId('photo-tile')).toHaveCount(1);
  });

  test('A11Y-01 (J1): no serious or critical violation on the gallery and the large view', async ({
    page,
  }) => {
    await loadFolder(page);
    const check = async () => {
      const results = await new AxeBuilder({ page }).analyze();
      const blocking = results.violations.filter((v) =>
        ['serious', 'critical'].includes(v.impact ?? ''),
      );
      expect(blocking.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
    };
    await check();
    await page.locator('.tile__img').first().dblclick();
    await expect(page.getByRole('dialog')).toBeVisible();
    await check();
  });

  test('A11Y-02 (J1): the gallery can be browsed with the keyboard only', async ({ page }) => {
    await loadFolder(page);
    await page.getByRole('button', { name: 'OK' }).click();
    const tiles = page.locator('.tile__open');
    await tiles.first().focus();
    await page.keyboard.press('ArrowRight');
    await expect(tiles.nth(1)).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(tiles.nth(1)).toBeFocused();
  });

  test('E2E-12 (J1): the library and the large view switch FR ⇄ EN with no raw key', async ({
    page,
  }) => {
    await loadFolder(page);
    const rawKey = /\b(nav|library|gallery|indexing|viewer)\.[a-zA-Z]+/;
    await page.getByRole('radio', { name: 'Anglais' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('My library');
    await expect(page.getByRole('status')).toHaveText(/301 new photos added/);
    await expect(page.locator('body')).not.toContainText(rawKey);
    await page.locator('.tile__img').first().dblclick();
    await expect(page.getByRole('dialog', { name: 'Large photo view' })).toBeVisible();
    await expect(page.locator('body')).not.toContainText(rawKey);
    await page.keyboard.press('Escape');
    await page.getByRole('radio', { name: 'French' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ma bibliothèque');
  });

  test('E2E-13 (J1): indexing and browsing send no request outside the app origin', async ({
    page,
    baseURL,
  }) => {
    const origin = new URL(baseURL ?? 'http://localhost:4173').origin;
    const external: string[] = [];
    page.on('request', (request) => {
      const url = new URL(request.url());
      if (url.protocol.startsWith('http') && url.origin !== origin) external.push(request.url());
    });
    await loadFolder(page);
    await page.locator('.tile__img').first().dblclick();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Escape');
    await page.reload();
    await page.waitForLoadState('networkidle');
    expect(external).toEqual([]);
  });
});
