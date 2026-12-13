import { expect, test, type Page } from '@playwright/test';
import { albumWithPhotos } from './editor-helpers';
import { loadFolder } from './helpers';

// EV-10: the main screens work on tablet (landscape, portrait) and phone formats
async function noHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
}

test('RESP-01 home, library and albums fit the screen, navigation reachable', async ({
  page,
}, testInfo) => {
  // Four browser formats run side by side on two CPU cores: indexing takes longer
  test.setTimeout(120_000);
  await page.goto('./');
  await expect(page.getByRole('navigation')).toBeVisible();
  await noHorizontalScroll(page);
  await testInfo.attach('accueil', { body: await page.screenshot(), contentType: 'image/png' });

  await loadFolder(page, undefined, 100_000);
  await expect(page.locator('.tile__open').first()).toBeVisible();
  await noHorizontalScroll(page);
  await testInfo.attach('bibliotheque', {
    body: await page.screenshot(),
    contentType: 'image/png',
  });

  await page.getByRole('navigation').getByRole('button', { name: 'Mes albums' }).click();
  await page.getByRole('button', { name: 'Créer un album' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await noHorizontalScroll(page);
  await page.getByLabel("Nom de l'album").fill('Sur tablette');
  await page.keyboard.press('Enter');
  await expect(page.locator('.album-card')).toBeVisible();
  await noHorizontalScroll(page);
  await testInfo.attach('albums', { body: await page.screenshot(), contentType: 'image/png' });
});

test('RESP-02 the page editor fits tablets and phones', async ({ page }, testInfo) => {
  test.setTimeout(120_000);
  await page.goto('./');
  await loadFolder(page, undefined, 100_000);
  await page.getByRole('button', { name: 'OK' }).click();
  await albumWithPhotos(page, 'Mobile', 5);
  await page.getByRole('button', { name: 'Mettre en page' }).click();
  await page.getByRole('button', { name: 'Remplir automatiquement' }).click();
  await page.getByRole('button', { name: 'Double page suivante' }).click();
  await expect(page.getByTestId('page')).toHaveCount(2);
  await noHorizontalScroll(page);
  const narrow = page.getByText('Pour mettre en page confortablement');
  if ((page.viewportSize()?.width ?? 1000) <= 600) await expect(narrow).toBeVisible();
  else await expect(narrow).toBeHidden();
  await testInfo.attach('editeur', { body: await page.screenshot(), contentType: 'image/png' });
});
