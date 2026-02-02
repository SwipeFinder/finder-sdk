import { defineConfig, devices } from '@playwright/test';

/**
 * Konfiguracja Playwright Test.
 * Zobacz https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './e2e',

  /* Uruchom testy równolegle w plikach */
  fullyParallel: true,

  /* Nie pozwól na testy z .only w CI */
  forbidOnly: !!process.env.CI,

  /* Powtarzaj tylko w CI */
  retries: process.env.CI ? 2 : 0,

  /* Ograniczaj równoległość w CI */
  workers: process.env.CI ? 1 : undefined,

  /* Reporter do użycia */
  reporter: 'html',

  /* Wspólne ustawienia dla wszystkich projektów */
  use: {
    /* URL bazowy dla actions takich jak `await page.goto('/')`. */
    /* UWAGA: Parametr creative jest wymagany do poprawnego załadowania aplikacji */
    baseURL: 'http://localhost:3011',

    /* Zbieraj trace gdy test nie powiedzie się */
    trace: 'on-first-retry',

    /* Screenshot tylko przy błędzie */
    screenshot: 'only-on-failure',
  },

  /* Konfiguruj projekty dla głównych przeglądarek */
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Pixel 5'],
      },
    },

    // Odkomentuj poniższe projekty, aby uruchamiać testy na innych przeglądarkach
    // {
    //   name: 'firefox',
    //   use: { ...devices['Desktop Firefox'] },
    // },

    // {
    //   name: 'webkit',
    //   use: { ...devices['Desktop Safari'] },
    // },

    /* Testy dla urządzeń mobilnych */
    // {
    //   name: 'Mobile Chrome',
    //   use: { ...devices['Pixel 5'] },
    // },
    // {
    //   name: 'Mobile Safari',
    //   use: { ...devices['iPhone 12'] },
    // },
  ],

  /* Uruchom lokalny serwer deweloperski przed rozpoczęciem testów */
  webServer: {
    command: 'npm run dev:test',
    url: 'http://localhost:3011',
    reuseExistingServer: !process.env.CI,
  },
});

