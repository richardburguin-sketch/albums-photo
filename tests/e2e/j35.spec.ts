import { expect, test, type Page } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';
import { readFile } from 'node:fs/promises';
import { albumWithPhotos } from './editor-helpers';
import path from 'node:path';
import { choosePhotos, fixturePhotos, FIXTURES_DIR } from './helpers';

// Campaign TF-J3.5 (docs/tests/campagne-TF-J3.5.md): the `[auto]` cases, phone first (D-17).
// Runs on the phone format (412 × 915) and on the PC.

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

const isPhone = (page: Page) => (page.viewportSize()?.width ?? 1000) <= 600;

/** An album of `count` photos chosen on the phone, laid out automatically */
async function laidOutAlbum(page: Page, title: string, count: number) {
  await page.goto('./');
  await choosePhotos(page, fixturePhotos(count));
  await albumWithPhotos(page, title, count);
  await page.getByRole('button', { name: 'Mettre en page' }).click();
  await page.getByRole('button', { name: 'Placer les photos pour moi' }).click();
}

test.describe('Éditeur sur téléphone (D-22, A-RM-05 à 08)', () => {
  test('E2E-J35-03 phone: the cover then the pages one under the other, numbered (TF-J35-14)', async ({
    page,
  }) => {
    test.skip(!isPhone(page), 'Phone format only');
    await laidOutAlbum(page, 'Liste', 8);
    const pages = page.getByTestId('page');
    const total = await pages.count();
    expect(total).toBeGreaterThan(4);
    const boxes = await pages.evaluateAll((els) =>
      els.map((el) => {
        const r = el.getBoundingClientRect();
        return { x: r.x, y: r.y + window.scrollY, w: r.width };
      }),
    );
    for (let i = 1; i < boxes.length; i++) {
      expect(boxes[i]!.y).toBeGreaterThan(boxes[i - 1]!.y);
      expect(Math.abs(boxes[i]!.x - boxes[0]!.x)).toBeLessThan(2);
    }
    await expect(page.getByTestId('page-number')).toHaveCount(total);
    await expect(page.getByTestId('page-number').nth(1)).toHaveText('Page 2');
    await expect(page.getByRole('button', { name: 'Double page suivante' })).toBeHidden();
    await expect(page.getByRole('navigation', { name: 'Doubles pages du livre' })).toHaveCount(0);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
  });

  test('E2E-J35-04 tablet and PC: a double page with its fold, and every page at a glance (TF-J35-15)', async ({
    page,
  }) => {
    test.skip(isPhone(page), 'Tablet and PC formats');
    await laidOutAlbum(page, 'Livre', 8);
    await page.getByRole('button', { name: 'Double page suivante' }).click();
    await page.getByRole('button', { name: 'Double page suivante' }).click();
    await expect(page.getByTestId('spread-position')).toHaveText(/^Pages 4–5 sur \d+$/);
    await expect(page.locator('.spread__page--left')).toHaveCount(1);
    await expect(page.locator('.spread__page--right')).toHaveCount(1);
    await expect(page.getByTestId('page-number')).toHaveText(['Page 4', 'Page 5']);
    // The contact sheet shows every spread without scrolling sideways
    const strip = page.locator('.strip__list');
    expect(await strip.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
    const right = await strip.evaluate((el) => el.getBoundingClientRect().right);
    const edges = await page
      .locator('.strip__item')
      .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().right));
    for (const edge of edges) expect(edge).toBeLessThanOrEqual(right + 1);
  });

  test('E2E-J35-05 touching the cover title opens it, with a pencil (TF-J35-16)', async ({
    page,
  }) => {
    await laidOutAlbum(page, 'Été', 4);
    if (!isPhone(page)) await expect(page.getByTestId('spread-position')).toHaveText('Couverture');
    await expect(page.getByTestId('title-pencil').first()).toBeVisible();
    const title = page.getByRole('textbox', { name: "Titre de l'album" });
    await title.click();
    await expect(title).toBeFocused();
    await title.fill('Notre été');
    await page.keyboard.press('Tab');
    await expect(title).toHaveValue('Notre été');
  });

  test('E2E-J35-06 phone toolbar on one line, « … » menu, back closes it first (TF-J35-17, 18)', async ({
    page,
  }) => {
    test.skip(!isPhone(page), 'Phone format only');
    await laidOutAlbum(page, 'Menu', 4);
    const toolbar = page.getByRole('group', { name: 'Actions de mise en page' });
    const tops = await toolbar
      .locator(':scope > .button, :scope > .more-menu > .button')
      .evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().top)));
    expect(tops.length).toBe(4);
    expect(new Set(tops).size).toBe(1);
    await expect(toolbar.getByRole('button', { name: 'Imprimer ou partager' })).toBeVisible();

    const before = await page.getByTestId('page').count();
    await page.getByRole('button', { name: "Plus d'actions" }).click();
    const menu = page.getByRole('menu', { name: "Plus d'actions" });
    await expect(menu.getByRole('menuitem')).toHaveText([
      'Ajouter des pages',
      'Replacer automatiquement',
    ]);
    await menu.getByRole('menuitem', { name: 'Ajouter des pages' }).click();
    await expect(page.getByTestId('page')).toHaveCount(before + 2);

    // Back: closes the menu, then leaves the editor for the album (A-RM-01 not regressed)
    await page.getByRole('button', { name: "Plus d'actions" }).click();
    await expect(menu).toBeVisible();
    await page.goBack();
    await expect(menu).toHaveCount(0);
    await expect(page.getByRole('heading', { level: 1, name: /Mise en page/ })).toBeVisible();
    await page.goBack();
    await expect(page.getByTestId('album-summary')).toBeVisible();
  });
});

const SCREENSHOTS = [
  'Screenshot_20240512-101010.png',
  '20240601_120000.png',
  'PANO_20240701_100000.jpg',
].map((name) => path.join(FIXTURES_DIR, '..', 'screenshots', name));

test.describe('Masquer (D-23, EV-22)', () => {
  test('E2E-J35-07 screen captures are hidden; photos hidden by hand come back; kept after reload and in the backup (TF-J35-08, 09)', async ({
    page,
  }) => {
    test.setTimeout(90_000);
    await page.goto('./');
    await choosePhotos(page, [...fixturePhotos(6), ...SCREENSHOTS]);
    const tiles = page.locator('.tile__open');
    // TF-J35-08: the 2 captures are not in the gallery; the panorama (real photo) is
    await expect(tiles).toHaveCount(7);
    const summary = page.getByTestId('library-summary');
    await expect(summary).toContainText('7 photos');
    await expect(page.getByTestId('hidden-summary')).toHaveText(/2 captures masquées · Afficher/);

    // TF-J35-09: hide two photos by hand
    await tiles.nth(0).click();
    await tiles.nth(1).click();
    await page.getByRole('button', { name: 'Masquer', exact: true }).click();
    await expect(page.getByTestId('toast')).toContainText('2 photos masquées');
    await expect(tiles).toHaveCount(5);
    await expect(page.getByTestId('hidden-summary')).toContainText(
      '2 captures masquées · 2 photos masquées',
    );

    await page.getByRole('radio', { name: 'Photos masquées' }).click();
    await expect(tiles).toHaveCount(4);
    await tiles.nth(0).click();
    await page.getByRole('button', { name: 'Réafficher' }).click();
    await expect(tiles).toHaveCount(3);
    await page.getByRole('radio', { name: 'Toutes' }).click();
    await expect(tiles).toHaveCount(6);

    // Kept after a reload; nothing changed among Ambrea's copies
    await page.reload();
    await expect(page.locator('.tile__open')).toHaveCount(6);
    await page.getByRole('radio', { name: 'Photos masquées' }).click();
    await expect(page.locator('.tile__open')).toHaveCount(3);
    expect(await copiesInOpfs(page)).toBe(9);

    // And in the backup
    await page.getByRole('navigation').getByRole('button', { name: 'Mes albums' }).click();
    const downloading = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Exporter une sauvegarde' }).click();
    const backup = JSON.parse(await readFile((await (await downloading).path())!, 'utf8')) as {
      visibility: Record<string, boolean>;
    };
    const values = Object.values(backup.visibility);
    expect(values.filter((v) => v)).toHaveLength(1);
    expect(values.filter((v) => !v)).toHaveLength(1);
  });
});
