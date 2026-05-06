import { expect, Page, test } from '@playwright/test';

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

test.describe('Dashboard smoke', () => {
  test('boots, navigates routes, and renders mocked dashboard data', async ({ page }) => {
    const browserErrors = captureBrowserErrors(page);
    const selectedMetricsResponse = createDeferred<void>();
    const unexpectedApiRequests = await mockDashboardApi(page, selectedMetricsResponse.promise);

    await test.step('boot app and render heatmap route', async () => {
      await page.goto('/');

      await expect(page).toHaveURL(/\/heatmap$/);
      await expect(page.getByRole('heading', { name: 'UlysesSuite' })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Heatmap Grid' })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Auto-Scaling' })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Server Metrics' })).toBeVisible();

      await expect(page.getByRole('heading', { name: 'Infrastructure Heatmap' })).toBeVisible();
      await expect(page.getByTestId('heatmap-grid')).toBeVisible();
      await expect(page.getByText('api-01')).toBeVisible();
      await expect(page.getByText('worker-01')).toBeVisible();
      const heatmapCells = page.getByTestId('heatmap-cell');
      await expect(heatmapCells.first()).toBeVisible();
      expect(await heatmapCells.count()).toBeGreaterThanOrEqual(3);
    });

    await test.step('open heatmap metric details', async () => {
      await expectHeatmapDetail(page, { status: 'Healthy', cpu: '35%', ram: '44%' });
      await expectHeatmapDetail(page, { status: 'Warning', cpu: '76%', ram: '61%' });
      await expectHeatmapDetail(page, { status: 'Critical', cpu: '93%', ram: '88%' });
    });

    await test.step('navigate to metrics and render selected server data', async () => {
      await page.getByRole('link', { name: 'Server Metrics' }).click();
      await expect(page).toHaveURL(/\/server-metrics$/);
      await expect(page.getByRole('heading', { name: 'Server Performance Metrics' })).toBeVisible();
      await expect(page.getByTestId('metrics-empty-state')).toContainText('No data to display');

      await page.getByTestId('server-select').selectOption('server-a');
      await expect(page.getByTestId('metrics-loading')).toContainText('Fetching metrics');
      selectedMetricsResponse.resolve();

      const warningMetricRow = page.getByTestId('metric-row').filter({ hasText: 'Warning' });
      await expect(warningMetricRow).toContainText('76%');
      await expect(warningMetricRow).toContainText('61%');
      await expect(warningMetricRow).toContainText('Warning');
    });

    await test.step('navigate to auto-scaling and enable basic submit path', async () => {
      await page.getByRole('link', { name: 'Auto-Scaling' }).click();
      await expect(page).toHaveURL(/\/auto-scaling$/);
      await expect(page.getByRole('heading', { name: 'Create Auto-Scaling Policy' })).toBeVisible();

      const submitButton = page.getByRole('button', { name: 'Create Scaling Policy' });
      await expect(submitButton).toBeDisabled();
      await page.getByPlaceholder('e.g. Production Web Tier').fill('Production Web Tier');
      await expect(submitButton).toBeEnabled();
    });

    await test.step('assert no unexpected API calls or browser errors', async () => {
      expect(unexpectedApiRequests).toEqual([]);
      expect(browserErrors).toEqual([]);
    });
  });
});

async function mockDashboardApi(page: Page, selectedMetricsResponse: Promise<void>): Promise<string[]> {
  const unexpectedApiRequests: string[] = [];

  await page.route('http://localhost:3000/**', async route => {
    const url = new URL(route.request().url());

    if (url.pathname === '/servers') {
      await route.fulfill({
        json: servers,
        headers: { 'access-control-allow-origin': '*' }
      });
      return;
    }

    if (url.pathname === '/metrics') {
      const selectedServerId = url.searchParams.get('serverId');
      const body = selectedServerId
        ? metrics.filter(metric => metric.serverId === selectedServerId)
        : metrics;

      if (selectedServerId) {
        await selectedMetricsResponse;
      }

      await route.fulfill({
        json: body,
        headers: { 'access-control-allow-origin': '*' }
      });
      return;
    }

    unexpectedApiRequests.push(route.request().url());
    await route.abort('failed');
  });

  return unexpectedApiRequests;
}

function createDeferred<T>(): { promise: Promise<T>; resolve: (value: T) => void } {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>(innerResolve => {
    resolve = innerResolve;
  });

  return { promise, resolve };
}

function captureBrowserErrors(page: Page): string[] {
  const errors: string[] = [];

  page.on('pageerror', error => {
    errors.push(error.message);
  });

  page.on('console', message => {
    if (message.type() === 'error') {
      errors.push(message.text());
    }
  });

  return errors;
}

async function expectHeatmapDetail(
  page: Page,
  expected: { status: string; cpu: string; ram: string }
): Promise<void> {
  await openHeatmapDetailWithStatus(page, expected.status);
  await expect(page.getByText(expected.cpu)).toBeVisible();
  await expect(page.getByText(expected.ram)).toBeVisible();
  await closeHeatmapDetail(page);
}

async function openHeatmapDetailWithStatus(page: Page, status: string): Promise<void> {
  const cells = page.getByTestId('heatmap-cell');
  const cellCount = await cells.count();

  for (let index = 0; index < cellCount; index += 1) {
    await cells.nth(index).click();

    const detailHeading = page.getByRole('heading', { name: 'Server Detail' });
    await expect(detailHeading).toBeVisible();

    if (await page.getByText(status, { exact: true }).isVisible()) {
      return;
    }

    await closeHeatmapDetail(page);
  }

  throw new Error(`Expected a heatmap cell to open a "${status}" detail`);
}

async function closeHeatmapDetail(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Server Detail' })).toBeHidden();
}
