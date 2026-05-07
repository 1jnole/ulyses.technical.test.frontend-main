import { defineConfig } from '@playwright/test';

const port = process.env['PORT'] ?? '4200';
const host = '127.0.0.1';
const baseURL = `http://${host}:${port}`;
const isCI = Boolean(process.env['CI']);
const channel = process.env['PLAYWRIGHT_CHANNEL'];

export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 1 : undefined,
  expect: {
    timeout: 10_000,
  },
  reporter: [['list']],
  use: {
    baseURL,
    ...(channel ? { channel } : {}),
    screenshot: 'only-on-failure',
    trace: isCI ? 'on-first-retry' : 'retain-on-failure',
  },
  webServer: {
    command: `npm start -- --host ${host} --port ${port}`,
    url: baseURL,
    reuseExistingServer: !process.env['CI'],
    timeout: 120_000,
  },
});
