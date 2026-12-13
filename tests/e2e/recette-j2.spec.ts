import path from 'node:path';
import { expect, test } from '@playwright/test';
import { FIXTURES_DIR, loadFolder, readManifest } from './helpers';

// Fixes of the J2 functional campaign (13/12/2026), version 0.4.1
const photos = readManifest().filter((m) => !m.unsupported);
const in2024 = photos.filter((m) => m.file.startsWith('2024/')).length;

test.describe('J2 campaign fixes', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('./');
  });

  test('EV-14 a folder added twice is shown once with "Dédoublonnage automatique"', async ({
    page,
  }) => {
    await loadFolder(page);
    await page.getByRole('button', { name: 'OK' }).click();
    // The 2024 sub-folder, added on its own: its photos are already in the library
    await loadFolder(page, path.join(FIXTURES_DIR, '2024'));
    const summary = page.getByTestId('library-summary');
    await expect(summary).toContainText(`${photos.length} photos`);
    await expect(summary).toContainText(`${in2024} copies identiques masquées`);
    await page.getByRole('checkbox', { name: 'Dédoublonnage automatique' }).uncheck();
    await expect(summary).toContainText(`${photos.length + in2024} photos`);
    // The choice is kept after a reload
    await page.reload();
    await expect(
      page.getByRole('checkbox', { name: 'Dédoublonnage automatique' }),
    ).not.toBeChecked();
  });

  test('EV-13 "Gérer mes dossiers" removes a folder; "Arrêter l\'analyse" is offered', async ({
    page,
  }) => {
    await page.getByTestId('folder-input').setInputFiles(FIXTURES_DIR);
    await expect(page.getByRole('button', { name: "Arrêter l'analyse" })).toBeVisible();
    await page
      .getByRole('status')
      .filter({ hasText: /Terminé/ })
      .waitFor({ timeout: 60_000 });
    await page.getByRole('button', { name: 'OK' }).click();
    await loadFolder(page, path.join(FIXTURES_DIR, '2024'));
    await page.getByRole('button', { name: 'Gérer mes dossiers' }).click();
    const dialog = page.getByRole('dialog', { name: 'Mes dossiers de photos' });
    await expect(dialog.getByRole('listitem')).toHaveCount(2);
    await dialog.getByRole('button', { name: 'Retirer le dossier 2024' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Retirer' }).click();
    await expect(page.getByTestId('toast')).toContainText('Dossier retiré');
    await expect(page.getByTestId('library-summary')).not.toContainText('masquées');
  });

  test('A-J2-02 the selection bar stays in view when the page scrolls', async ({ page }) => {
    await page.setViewportSize({ width: 900, height: 500 });
    await loadFolder(page);
    await page.getByRole('button', { name: 'OK' }).click();
    await page.getByRole('button', { name: 'Sélectionner' }).click();
    await page.locator('.tile__open').first().click();
    await page.mouse.wheel(0, 600);
    await page.waitForTimeout(200);
    const bar = await page.locator('.selection-bar').boundingBox();
    expect(bar).not.toBeNull();
    expect(bar!.y).toBeGreaterThanOrEqual(0);
    expect(bar!.y).toBeLessThan(500);
  });
});
