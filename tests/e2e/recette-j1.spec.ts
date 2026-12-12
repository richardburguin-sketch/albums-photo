import { expect, test } from '@playwright/test';
import { loadFolder } from './helpers';

// Fixes of the functional campaign of 12/12/2026 (report rapport-2026-12-12-TF-J0-J1)
test.describe('J1 campaign fixes', () => {
  test('A-04 the tab title follows the interface language', async ({ page }) => {
    await page.goto('./');
    // Since J1.5 the app is named Ambrea in both languages: the title is set from app.name
    await expect(page).toHaveTitle('Ambrea');
    await page.getByRole('radio', { name: 'Anglais' }).click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page).toHaveTitle('Ambrea');
  });

  test('A-03 the gallery never runs over the footer, even while indexing', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('./');
    await loadFolder(page);
    const gallery = await page.getByTestId('gallery').boundingBox();
    const footer = await page.locator('.footer').boundingBox();
    expect(gallery && footer && gallery.y + gallery.height <= footer.y + 1).toBe(true);
  });

  test('A-06 in a short window (zoom 150 %), the gallery keeps most of the height', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 853, height: 480 });
    await page.goto('./');
    await loadFolder(page);
    const gallery = await page.getByTestId('gallery').boundingBox();
    expect(gallery!.height).toBeGreaterThan(480 * 0.8);
  });
});
