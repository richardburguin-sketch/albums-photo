import { readdirSync } from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';
import { readFile } from 'node:fs/promises';
import { FIXTURES_DIR } from './helpers';

// Campaign TF-J3.5 (docs/tests/campagne-TF-J3.5.md): the `[auto]` cases, phone first (D-17).
// Runs on the phone format (412 × 915) and on the PC.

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

async function copiesInOpfs(page: Page): Promise<number> {
  return page.evaluate(async () => {
    const root = await navigator.storage.getDirectory();
    let count = 0;
    const walk = async (dir: FileSystemDirectoryHandle) => {
      for await (const entry of (
        dir as unknown as { values(): AsyncIterable<FileSystemHandle> }
      ).values()) {
        if (entry.kind === 'file') count++;
        else await walk(entry as FileSystemDirectoryHandle);
      }
    };
    await walk(root);
    return count;
  });
}

test.describe('Photos du téléphone (D-21, EV-23, EV-24)', () => {
  test('E2E-J35-01 the home screen and the library start with « Choisir des photos » (TF-J35-02)', async ({
    page,
  }) => {
    await page.goto('./');
    const home = page.locator('.home__buttons .button');
    await expect(home).toHaveText(['Choisir des photos', 'Ajouter un dossier']);
    // The amber button is the first one
    await expect(home.first()).not.toHaveClass(/button--secondary/);
    await page.getByRole('navigation').getByRole('button', { name: 'Ma bibliothèque' }).click();
    await expect(page.locator('.library__source-buttons .button')).toHaveText([
      'Choisir des photos',
      'Ajouter un dossier',
    ]);
  });

  test('E2E-J35-02 chosen photos are copied, full quality after a reload, exported, then removed (TF-J35-03 to 06)', async ({
    page,
  }) => {
    test.setTimeout(150_000);
    const requests: string[] = [];
    page.on('request', (request) => requests.push(request.url()));
    await page.goto('./');
    await page.getByRole('button', { name: 'Choisir des photos' }).click();
    // TF-J35-03: an estimate before the analysis, then the photos in the library
    await page.getByTestId('photos-input').setInputFiles(fixturePhotos(12));
    await expect(page.getByTestId('indexing-estimate')).toContainText(/environ/);
    await page
      .getByRole('status')
      .filter({ hasText: 'Terminé : 12 nouvelles photos ajoutées.' })
      .waitFor({ timeout: 60_000 });
    await page.getByRole('button', { name: 'OK' }).click();
    await expect(page.getByTestId('library-summary')).toContainText('12 photos');
    expect(await copiesInOpfs(page)).toBe(12);

    // The same photos chosen again: nothing copied twice
    await choosePhotos(page, fixturePhotos(3));
    expect(await copiesInOpfs(page)).toBe(12);

    // TF-J35-04: after a reload, the original in full quality, and the space taken
    await page.reload();
    await page.locator('.tile__open').first().dblclick();
    await expect(page.locator('.viewer__img')).toHaveAttribute('data-quality', 'original');
    await expect(page.getByText(/Aperçu réduit/)).toHaveCount(0);
    await page.getByRole('button', { name: 'Fermer' }).click();
    await page.getByRole('button', { name: 'Mes dossiers' }).click();
    const dialog = page.getByTestId('folders-dialog');
    await expect(dialog).toContainText('Photos du téléphone');
    await expect(dialog.getByTestId('folder-meta')).toContainText(
      /12 photos · .* gardés dans Ambrea/,
    );
    await dialog.getByRole('button', { name: 'Fermer' }).click();

    // TF-J35-05: a print PDF of these photos after the reload, at full resolution, no question asked
    await page.getByRole('navigation').getByRole('button', { name: 'Mes albums' }).click();
    await page.getByRole('button', { name: 'Créer un album' }).click();
    await page.getByLabel("Nom de l'album").fill('Téléphone');
    await page.keyboard.press('Enter');
    await page.getByRole('button', { name: /Ouvrir l'album Téléphone/ }).click();
    await page.getByRole('button', { name: 'Ajouter des photos' }).click();
    for (let i = 0; i < 4; i++) await page.locator('.tile__open').nth(i).click();
    await page.getByRole('button', { name: 'Ajouter 4 photos' }).click();
    await page.getByRole('button', { name: 'Mettre en page' }).click();
    await page.getByRole('button', { name: 'Placer les photos pour moi' }).click();
    await page.getByRole('button', { name: 'Imprimer ou partager', exact: true }).click();
    await page.getByLabel('Imprimeur', { exact: true }).selectOption('generic');
    const downloading = page.waitForEvent('download');
    await page.getByRole('dialog').getByRole('button', { name: 'Exporter', exact: true }).click();
    const download = await downloading;
    await expect(page.getByText('Votre fichier est prêt.')).toBeVisible();
    // Read from Ambrea's copies, not from a reduced preview
    await expect(page.getByText(/introuvable|aperçu réduit/)).toHaveCount(0);
    const pdf = await PDFDocument.load(await readFile((await download.path())!), {
      updateMetadata: false,
    });
    expect(pdf.getPageCount()).toBeGreaterThan(0);
    await page.getByRole('dialog').getByRole('button', { name: 'Fermer' }).first().click();

    // TF-J35-06: removing the source deletes the copies; the album keeps its places
    await page.getByRole('navigation').getByRole('button', { name: 'Ma bibliothèque' }).click();
    await page.getByRole('button', { name: 'Mes dossiers' }).click();
    await page.getByRole('button', { name: 'Retirer le dossier Photos du téléphone' }).click();
    await expect(page.getByTestId('remove-folder-dialog')).toContainText(
      'Les photos de votre téléphone ne sont pas touchées',
    );
    await page.getByRole('button', { name: 'Retirer', exact: true }).click();
    await expect(page.getByTestId('toast')).toContainText('espace libéré');
    await expect.poll(() => copiesInOpfs(page)).toBe(0);
    await page.getByTestId('folders-dialog').getByRole('button', { name: 'Fermer' }).click();
    await expect(page.locator('.tile__open')).toHaveCount(0);
    await page.getByRole('navigation').getByRole('button', { name: 'Mes albums' }).click();
    await page.getByRole('button', { name: /Ouvrir l'album Téléphone/ }).click();
    await expect(page.getByText('Photo introuvable').first()).toBeVisible();

    // TF-J35-22: nothing left the application
    const origin = new URL(page.url()).origin;
    expect(
      requests.filter(
        (url) => !url.startsWith(origin) && !url.startsWith('blob:') && !url.startsWith('data:'),
      ),
    ).toEqual([]);
  });
});
