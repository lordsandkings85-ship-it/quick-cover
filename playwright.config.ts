import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  timeout: 30000,
  // Single worker avoids GPU/WebGL contention in the 3D hero and keeps runs deterministic.
  workers: 1,
  retries: 0,
  use: {
    baseURL: 'http://127.0.0.1:4181',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        launchOptions: {
          executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
        },
      },
    },
  ],
  webServer: {
    command: 'npx.cmd vite preview --port 4181 --strictPort --host 127.0.0.1',
    url: 'http://127.0.0.1:4181',
    reuseExistingServer: !process.env.CI,
    timeout: 60000,
  },
});
