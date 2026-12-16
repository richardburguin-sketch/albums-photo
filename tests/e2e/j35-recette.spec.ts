import { expect, test, type Page } from '@playwright/test';
import { albumWithPhotos, layoutInDb } from './editor-helpers';
import { choosePhotos, fixturePhotos } from './helpers';

// Anomalies of the user sheet J3.5 (15/12/2026), with touches, on 412 px and 360 px phones.
// Run by the « phone » project (see testMatch in playwright.config.ts).

async function laidOutAlbum(page: Page, title: string, count: number, width: number) {
  // Chrome refuses the file chooser below 400 px: the photos are chosen first, then the width set
  await page.goto('./');
  await choosePhotos(page, fixturePhotos(count));
  await albumWithPhotos(page, title, count);
  await page.setViewportSize({ width, height: width === 360 ? 780 : 915 });
  await page.getByRole('button', { name: 'Mettre en page' }).tap();
  await page.getByRole('button', { name: 'Placer les photos pour moi' }).tap();
}

/** Chooses the photo of the second page and starts cropping it, then zooms in */
async function startCrop(page: Page) {
  await page.getByTestId('page').nth(1).getByTestId('slot').first().tap();
  await page.getByRole('button', { name: 'Recadrer' }).tap();
  await page.getByRole('slider', { name: /Zoom/ }).fill('200');
}

const zoomInDb = async (page: Page, title: string) =>
  (await layoutInDb(page, title))?.pages[1]?.slots[0]?.crop.zoom;

for (const width of [412, 360]) {
  test.describe(`Recette J3.5 sur téléphone, ${width} px`, () => {
    test.beforeEach(({ page }) => {
      test.skip((page.viewportSize()?.width ?? 1000) > 600, 'Phone format only');
    });

    test(`E2E-J35-30 the crop is validated from the screen (A-J3.5-RM-01, ${width} px)`, async ({
      page,
    }) => {
      await laidOutAlbum(page, 'Recadrage', 8, width);
      await startCrop(page);
      const done = page.getByRole('button', { name: 'Valider le recadrage' });
      // In view without scrolling: the pages follow one another under the crop controls
      await expect(done).toBeInViewport();
      await done.tap();
      await expect(done).toHaveCount(0);
      await expect.poll(() => zoomInDb(page, 'Recadrage')).toBe(2);
    });

    test(`E2E-J35-31 « back » cancels the crop and stays in the editor (A-J3.5-RM-02, ${width} px)`, async ({
      page,
    }) => {
      await laidOutAlbum(page, 'Retour', 8, width);
      await startCrop(page);
      await expect.poll(() => zoomInDb(page, 'Retour')).toBe(2);
      await page.goBack();
      await expect(page.getByRole('heading', { level: 1, name: /Mise en page/ })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Valider le recadrage' })).toHaveCount(0);
      await expect.poll(() => zoomInDb(page, 'Retour')).toBe(1);
      // The next « back » leaves the editor, one step as before
      await page.goBack();
      await expect(page.getByTestId('album-summary')).toBeVisible();
    });

    test(`E2E-J35-32 two pages are added and removed (A-J3.5-RM-03, D-34, ${width} px)`, async ({
      page,
    }) => {
      await laidOutAlbum(page, 'Pages', 8, width);
      const pages = page.getByTestId('page');
      await expect(pages.nth(1)).toBeVisible();
      const before = await pages.count();
      await page.getByRole('button', { name: 'Ajouter 2 pages après la page 3' }).tap();
      await expect(pages).toHaveCount(before + 2);
      await page.getByRole('button', { name: 'Supprimer les pages 4 et 5' }).tap();
      await page
        .getByTestId('delete-spread-dialog')
        .getByRole('button', { name: 'Supprimer' })
        .tap();
      await expect(pages).toHaveCount(before);
      await expect.poll(async () => (await layoutInDb(page, 'Pages'))?.pages.length).toBe(before);
    });

    test(`E2E-J35-33 photos added after the layout get their pages (A-J3.5-RM-03, D-34, ${width} px)`, async ({
      page,
    }) => {
      await page.goto('./');
      await choosePhotos(page, fixturePhotos(8));
      await albumWithPhotos(page, 'Suite', 4);
      await page.setViewportSize({ width, height: width === 360 ? 780 : 915 });
      await page.getByRole('button', { name: 'Mettre en page' }).tap();
      await page.getByRole('button', { name: 'Placer les photos pour moi' }).tap();
      await page.getByRole('button', { name: /Retour à l'album/ }).tap();
      await page.getByRole('button', { name: 'Ajouter des photos' }).tap();
      // Only the photos used in no album: the picker hides the screen captures (D-23)
      await page.getByRole('radio', { name: 'Jamais utilisées' }).tap();
      const tiles = page.locator('.tile__open');
      await expect(tiles.first()).toBeVisible();
      const count = await tiles.count();
      // One tap at a time, as a person would: two quick taps read as a double tap (vue en grand)
      for (let i = 0; i < count; i++) {
        await tiles.nth(i).tap();
        await expect(tiles.nth(i)).toHaveAttribute('aria-pressed', 'true');
        await page.waitForTimeout(400);
      }
      await page
        .getByRole('button', { name: `Ajouter ${count} photo${count > 1 ? 's' : ''}` })
        .tap();
      await page.getByRole('button', { name: 'Mettre en page' }).tap();
      await expect(page.getByTestId('unplaced-count')).toHaveText(
        'Toutes les photos sont placées.',
      );
    });

    test(`E2E-J35-34 an optional caption on every template, the photo takes its place back (D-33, A-J3.5-RM-08, ${width} px)`, async ({
      page,
    }) => {
      await laidOutAlbum(page, 'Légende', 8, width);
      const second = page.getByTestId('page').nth(1);
      const slot = second.getByTestId('slot').first();
      const caption = second.getByRole('textbox', { name: 'Légende' });
      await expect(caption).toHaveCount(0);
      const height = (await slot.boundingBox())!.height;
      await page.getByRole('button', { name: 'Ajouter une légende à la page 2' }).tap();
      await caption.fill('Au lac');
      await caption.blur();
      expect((await slot.boundingBox())!.height).toBeLessThan(height);
      await caption.fill('');
      await caption.blur();
      await expect(caption).toHaveCount(0);
      await expect.poll(async () => (await slot.boundingBox())!.height).toBeCloseTo(height, 0);
    });

    test(`E2E-J35-35 long texts shrink then stop, with a counter (D-35, A-J3.5-RM-04, ${width} px)`, async ({
      page,
    }) => {
      await laidOutAlbum(page, 'Longueur', 8, width);
      await page.getByRole('button', { name: 'Ajouter une légende à la page 2' }).tap();
      const caption = page.getByTestId('page').nth(1).getByRole('textbox', { name: 'Légende' });
      await caption.fill('mot '.repeat(100));
      expect((await caption.inputValue()).length).toBe(120);
      await expect(page.getByTestId('text-counter')).toHaveText('120 / 120');
    });
  });
}
