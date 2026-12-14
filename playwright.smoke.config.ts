import { defineConfig, devices } from '@playwright/test';

// Contrôle de mise en ligne (harnais § 3) : runs against the deployed site, no local server.
// `SMOKE_URL` overrides the target (e.g. a preview); defaults to the production GitHub Pages URL.
export default defineConfig({
  testDir: './tests/smoke',
  testMatch: /.*\.smoke\.ts/,
  retries: 2,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: process.env.SMOKE_URL ?? 'https://richardburguin-sketch.github.io/ambrea/',
    locale: 'fr-FR',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'smoke-desktop', use: { ...devices['Desktop Chrome'] } },
    {
      name: 'smoke-phone',
      use: { ...devices['Desktop Chrome'], viewport: { width: 412, height: 915 }, hasTouch: true },
    },
  ],
});
