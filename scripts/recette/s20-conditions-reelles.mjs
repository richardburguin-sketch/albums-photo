/* global document, visualViewport, innerHeight -- code run in the page by Playwright */
// EV-43 – Contrôle « conditions réelles » sur le téléphone du banc (Galaxy S20, D-36), à chaque mise
// en ligne. Pilote le Chrome du téléphone par le pilote du banc (adb + CDP) :
//
//   node ~/ambrea-lab/tel.mjs scripts/recette/s20-conditions-reelles.mjs [version attendue]
//
// Vérifie : version en ligne ; pour chaque écran, rien de plus large que l'écran, rechargement qui
// garde l'écran, touche Retour qui reste dans Ambrea ; rotation en paysage ; grand texte 130 % et
// 150 % ; clavier ouvert dans « Nouvel album ». Rend un JSON { cas: OK | KO (détail) }.
// Aucun album, aucune photo n'est créé ni supprimé.
import { execSync } from 'node:child_process';

const SITE = 'https://richardburguin-sketch.github.io/ambrea/';
const adb = (command) => execSync(`adb shell ${command}`).toString().trim();
const wait = (page, ms) => page.waitForTimeout(ms);
const overflow = (page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
/** Opens a screen from the main navigation (programmatic click: the bar may be folded away) */
const go = async (page, screen) => {
  await page
    .getByRole('navigation')
    .getByRole('button', { name: screen })
    .evaluate((button) => button.click());
  await page.waitForTimeout(800);
};
const heading = (page) =>
  page
    .locator('h1')
    .first()
    .innerText()
    .catch(() => '');

export default async ({ page }) => {
  const expected = process.argv[3];
  const results = {};
  const check = (name, ok, detail = '') => {
    results[name] = ok ? 'OK' : `KO${detail ? ` (${detail})` : ''}`;
  };
  try {
    await run(page, expected, check);
  } catch (error) {
    check('déroulé', false, String(error.message).split('\n')[0]);
  }
  const ko = Object.values(results).filter((r) => r.startsWith('KO')).length;
  return { resultat: ko ? `${ko} KO` : 'tout OK', ...results };
};

async function run(page, expected, check) {
  await page.goto(SITE);
  await page.reload();
  await wait(page, 2500);
  // The version line is hidden on a phone (RESP-03): read its text without waiting for it
  const footer = await page
    .locator('[role=contentinfo]')
    .first()
    .textContent({ timeout: 3000 })
    .catch(() => '');
  check('version', !expected || footer.includes(expected), footer.trim());

  for (const screen of ['Accueil', 'Ma bibliothèque', 'Mes albums']) {
    await go(page, screen);
    await wait(page, 400);
    const before = await heading(page);
    const wide = await overflow(page);
    check(`${screen} – largeur 360 px`, wide <= 0, `${wide} px de trop`);
    await page.reload();
    await wait(page, 2500);
    check(`${screen} – rechargement`, (await heading(page)) === before, before);
  }

  // « Retour » from « Mes albums » comes back to « Ma bibliothèque », inside Ambrea
  await go(page, 'Ma bibliothèque');
  await go(page, 'Mes albums');
  adb('input keyevent KEYCODE_BACK');
  await wait(page, 1200);
  check(
    'Retour – un écran',
    page.url().startsWith(SITE) && (await heading(page)) === 'Ma bibliothèque',
    `${page.url()} – ${await heading(page)}`,
  );

  // Landscape
  const autoRotate = adb('settings get system accelerometer_rotation');
  try {
    adb('settings put system accelerometer_rotation 0');
    adb('settings put system user_rotation 1');
    await wait(page, 2500);
    const wide = await overflow(page);
    check('Paysage – largeur', wide <= 0, `${wide} px de trop`);
  } finally {
    adb('settings put system user_rotation 0');
    adb(`settings put system accelerometer_rotation ${autoRotate === '1' ? 1 : 0}`);
    await wait(page, 2000);
  }

  // Large text: Chrome's « Taille du texte » scales the page text; simulated on the root font size
  for (const scale of [130, 150]) {
    await page.evaluate((s) => (document.documentElement.style.fontSize = `${s}%`), scale);
    for (const screen of ['Accueil', 'Ma bibliothèque', 'Mes albums']) {
      await go(page, screen);
      const wide = await overflow(page);
      check(`Grand texte ${scale} % – ${screen}`, wide <= 0, `${wide} px de trop`);
    }
  }
  await page.evaluate(() => (document.documentElement.style.fontSize = ''));

  // Keyboard open in « Nouvel album »: « Créer » stays in view; « Retour » closes the window
  await go(page, 'Mes albums');
  await page
    .getByRole('button', { name: 'Créer un album' })
    .evaluate((button) => button.click(), undefined, { timeout: 5000 });
  const field = page.getByRole('textbox', { name: "Nom de l'album" });
  await field.tap().catch(() => field.click());
  await wait(page, 1500);
  const create = page.getByRole('dialog').getByRole('button', { name: 'Créer', exact: true });
  const box = await create.boundingBox();
  const height = await page.evaluate(() => visualViewport?.height ?? innerHeight);
  check('Clavier – « Créer » visible', Boolean(box) && box.y + box.height <= height + 1);
  adb('input keyevent KEYCODE_BACK'); // closes the keyboard
  await wait(page, 800);
  if (await page.getByRole('dialog').count()) adb('input keyevent KEYCODE_BACK');
  await wait(page, 1000);
  check('Clavier – Retour ferme la fenêtre', (await page.getByRole('dialog').count()) === 0);
}
