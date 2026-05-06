import { expect, test } from '@playwright/test';

const servers = [
  { id: 'server-a', hostname: 'api-01', region: 'eu-west-1', type: 'm5.large' },
  { id: 'server-b', hostname: 'worker-01', region: 'us-east-1', type: 't3.medium' }
];

const metrics = [
  {
    id: 'metric-warning',
    serverId: 'server-a',
    timestamp: '2026-01-02T00:00:00.000Z',
    cpuUsage: 76,
    ramUsage: 61,
    status: 'Warning'
  },
  {
    id: 'metric-healthy',
    serverId: 'server-a',
    timestamp: '2026-01-01T00:00:00.000Z',
    cpuUsage: 35,
    ramUsage: 44,
    status: 'Healthy'
  },
  {
    id: 'metric-critical',
    serverId: 'server-b',
    timestamp: '2026-01-01T00:00:00.000Z',
    cpuUsage: 93,
    ramUsage: 88,
    status: 'Critical'
  }
];

test.beforeEach(async ({ page }) => {
  await page.route('http://localhost:3000/servers', async route => {
    await route.fulfill({
      json: servers,
      headers: { 'access-control-allow-origin': '*' }
    });
  });

  await page.route('http://localhost:3000/metrics**', async route => {
    const url = new URL(route.request().url());
    const selectedServerId = url.searchParams.get('serverId');
    const body = selectedServerId
      ? metrics.filter(metric => metric.serverId === selectedServerId)
      : metrics;

    if (selectedServerId) {
      await new Promise(resolve => setTimeout(resolve, 150));
    }

    await route.fulfill({
      json: body,
      headers: { 'access-control-allow-origin': '*' }
    });
  });
});

test('smoke: dashboard boots, routes render, and mocked API data flows', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { name: 'UlysesSuite' })).toBeVisible();
  await expect(page.getByTestId('dashboard-nav-link')).toHaveText([
    'Heatmap Grid',
    'Auto-Scaling',
    'Server Metrics'
  ]);

  await expect(page.getByRole('heading', { name: 'Infrastructure Heatmap' })).toBeVisible();
  await expect(page.getByText('api-01')).toBeVisible();
  await expect(page.getByTestId('heatmap-cell')).toHaveCount(3);

  await page.getByRole('link', { name: 'Server Metrics' }).click();
  await expect(page.getByRole('heading', { name: 'Server Performance Metrics' })).toBeVisible();

  await page.getByTestId('server-select').selectOption('server-a');
  await expect(page.getByTestId('metrics-loading')).toContainText('Fetching metrics');
  const warningMetricRow = page.locator('[data-testid="metric-row"][data-metric-id="metric-warning"]');
  await expect(warningMetricRow).toContainText('76%');
  await expect(warningMetricRow).toContainText('61%');
  await expect(warningMetricRow).toContainText('Warning');

  await page.getByRole('link', { name: 'Auto-Scaling' }).click();
  await expect(page.getByRole('heading', { name: 'Create Auto-Scaling Policy' })).toBeVisible();

  const submitButton = page.getByTestId('create-policy-submit');
  await expect(submitButton).toBeDisabled();
  await page.getByTestId('policy-name-input').fill('Production Web Tier');
  await expect(submitButton).toBeEnabled();
});
