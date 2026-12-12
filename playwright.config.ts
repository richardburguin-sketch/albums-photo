import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://localhost:4173/albums-photo/',
    // Primary user is French-speaking; CT-02 overrides it with an English browser
    locale: 'fr-FR',
    // Disables CSS transitions (see styles.css) so accessibility checks never see a mid-animation state
    contextOptions: { reducedMotion: 'reduce' },
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      testDir: './tests/e2e',
      use: {
        ...devices['Desktop Chrome'],
        // Optional: reuse a locally installed Chrome (set PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH)
        launchOptions: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
          ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH }
          : {},
      },
    },
    {
      // PERF-01 to PERF-04: run with `npm run perf`, outside `npm run verify`
      name: 'perf',
      testDir: './tests/perf',
      testMatch: /.*\.perf\.ts/,
      use: {
        ...devices['Desktop Chrome'],
        launchOptions: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
          ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH }
          : {},
      },
    },
  ],
  webServer: {
    command: 'npm run build && npm run preview',
    url: 'http://localhost:4173/albums-photo/',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
