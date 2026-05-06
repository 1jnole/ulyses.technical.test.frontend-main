import { defineConfig } from '@playwright/test';

const port = process.env['PORT'] ?? '4200';
const host = '127.0.0.1';
const baseURL = `http://${host}:${port}`;

export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  expect: {
    timeout: 10_000
  },
  reporter: [['list']],
  use: {
    baseURL,
    channel: 'chrome',
    trace: 'on-first-retry'
  },
  webServer: {
    command: `npm start -- --host ${host} --port ${port}`,
    url: baseURL,
    reuseExistingServer: !process.env['CI'],
    timeout: 120_000
  }
});
