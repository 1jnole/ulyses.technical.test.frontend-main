import { expect, test, type Page } from '@playwright/test';

const servers = [
  { id: 'server-a', hostname: 'api-01', region: 'eu-west-1', type: 'm5.large' },
  { id: 'server-b', hostname: 'worker-01', region: 'us-east-1', type: 't3.medium' },
];

const metrics = [
  {
    id: 'metric-warning',
    serverId: 'server-a',
    timestamp: '2026-01-02T00:00:00.000Z',
    cpuUsage: 76,
    ramUsage: 61,
    status: 'Warning',
  },
  {
    id: 'metric-healthy',
    serverId: 'server-a',
    timestamp: '2026-01-01T00:00:00.000Z',
    cpuUsage: 35,
    ramUsage: 44,
    status: 'Healthy',
  },
  {
    id: 'metric-critical',
    serverId: 'server-b',
    timestamp: '2026-01-01T00:00:00.000Z',
    cpuUsage: 93,
    ramUsage: 88,
    status: 'Critical',
  },
];

test.describe('Dashboard smoke', () => {
  test('boots, navigates routes, and renders the default dashboard data', async ({ page }) => {
    const browserErrors = captureBrowserErrors(page);
    const unexpectedApiRequests = await mockDashboardApi(page);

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
    });

    await test.step('navigate to the metrics route', async () => {
      await page.getByRole('link', { name: 'Server Metrics' }).click();
      await expect(page).toHaveURL(/\/server-metrics$/);
      await expect(page.getByRole('heading', { name: 'Server Performance Metrics' })).toBeVisible();
      await expect(page.getByTestId('metrics-empty-state')).toContainText('No data to display');
    });

    await test.step('navigate to the auto-scaling route', async () => {
      await page.getByRole('link', { name: 'Auto-Scaling' }).click();
      await expect(page).toHaveURL(/\/auto-scaling$/);
      await expect(page.getByRole('heading', { name: 'Create Auto-Scaling Policy' })).toBeVisible();

      const submitButton = page.getByRole('button', { name: 'Create Scaling Policy' });
      await expect(submitButton).toBeDisabled();
    });

    await test.step('assert no unexpected API calls or browser errors', async () => {
      expect(unexpectedApiRequests).toEqual([]);
      expect(browserErrors).toEqual([]);
    });
  });
});

async function mockDashboardApi(page: Page): Promise<string[]> {
  const unexpectedApiRequests: string[] = [];

  await page.route(/https?:\/\/(?:localhost|127\.0\.0\.1):3000\/.*/, async (route) => {
    const url = new URL(route.request().url());

    if (url.pathname === '/servers') {
      await route.fulfill({
        json: servers,
        headers: { 'access-control-allow-origin': '*' },
      });
      return;
    }

    if (url.pathname === '/metrics') {
      const selectedServerId = url.searchParams.get('serverId');
      const body = selectedServerId ? metrics.filter((metric) => metric.serverId === selectedServerId) : metrics;

      await route.fulfill({
        json: body,
        headers: { 'access-control-allow-origin': '*' },
      });
      return;
    }

    unexpectedApiRequests.push(route.request().url());
    await route.abort('failed');
  });

  return unexpectedApiRequests;
}

function captureBrowserErrors(page: Page): string[] {
  const errors: string[] = [];

  page.on('pageerror', (error) => {
    errors.push(error.message);
  });

  page.on('console', (message) => {
    if (message.type() === 'error') {
      errors.push(message.text());
    }
  });

  return errors;
}
