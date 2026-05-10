import { expect, test, type Page, type Route } from '@playwright/test';

type ServerFixture = {
  readonly id: string;
  readonly hostname: string;
  readonly region: string;
  readonly type: string;
};

type MetricFixture = {
  readonly id: string;
  readonly serverId: string;
  readonly timestamp: string;
  readonly cpuUsage: number;
  readonly ramUsage: number;
  readonly status: 'Healthy' | 'Warning' | 'Critical';
};

type DashboardApiMock = {
  readonly unexpectedRequests: readonly string[];
};

const serverApiFixtures: readonly ServerFixture[] = [
  { id: 'server-a', hostname: 'api-01', region: 'eu-west-1', type: 'm5.large' },
  { id: 'server-b', hostname: 'worker-01', region: 'us-east-1', type: 't3.medium' },
];

const healthyMetricFixture: MetricFixture = {
  id: 'metric-healthy',
  serverId: 'server-a',
  timestamp: '2026-01-01T00:00:00.000Z',
  cpuUsage: 35,
  ramUsage: 44,
  status: 'Healthy',
};

const warningMetricFixture: MetricFixture = {
  id: 'metric-warning',
  serverId: 'server-a',
  timestamp: '2026-01-02T00:00:00.000Z',
  cpuUsage: 76,
  ramUsage: 61,
  status: 'Warning',
};

const criticalMetricFixture: MetricFixture = {
  id: 'metric-critical',
  serverId: 'server-b',
  timestamp: '2026-01-01T00:00:00.000Z',
  cpuUsage: 93,
  ramUsage: 88,
  status: 'Critical',
};

const metricApiFixtures: readonly MetricFixture[] = [healthyMetricFixture, warningMetricFixture, criticalMetricFixture];

test.describe('Infrastructure dashboard acceptance', () => {
  test('renders the heatmap and opens a metric detail', async ({ page }) => {
    const browserErrors = captureBrowserErrors(page);
    const dashboardApi = await mockDashboardApi(page, { metrics: [healthyMetricFixture] });

    await test.step('open the default dashboard route', async () => {
      await page.goto('/');

      await expect(page).toHaveURL(/\/heatmap$/);
      await expect(page.getByRole('heading', { name: 'Infrastructure Heatmap' })).toBeVisible();
    });

    await test.step('render the heatmap grid from API data', async () => {
      await expect(page.getByTestId('heatmap-grid')).toBeVisible();
      await expect(page.getByTestId('heatmap-date-column')).toHaveText(['Jan 1']);
      await expect(page.getByTestId('heatmap-server-row')).toHaveCount(2);
      await expect(page.getByText('api-01')).toBeVisible();
      await expect(page.getByText('worker-01')).toBeVisible();
    });

    await test.step('open a metric detail', async () => {
      await page.getByTestId('heatmap-cell').click();

      await expect(page.getByRole('heading', { name: 'Server Detail' })).toBeVisible();
      await expect(page.getByText('CPU Usage')).toBeVisible();
      await expect(page.getByText('RAM Usage')).toBeVisible();
    });

    await expectCleanRun(dashboardApi, browserErrors);
  });

  test('loads selected server metrics', async ({ page }) => {
    const browserErrors = captureBrowserErrors(page);
    const dashboardApi = await mockDashboardApi(page);

    await test.step('open the metrics viewer with no selected server', async () => {
      await page.goto('/server-metrics');

      await expect(page.getByRole('heading', { name: 'Server Performance Metrics' })).toBeVisible();
      await expect(page.getByTestId('metrics-empty-state')).toContainText('No data to display');
    });

    await test.step('select a server', async () => {
      await page.getByLabel('Target Server').selectOption('server-a');
    });

    await test.step('render the selected server metrics', async () => {
      const warningMetricRow = page.getByTestId('metric-row').filter({ hasText: 'Warning' });

      await expect(page.getByTestId('metrics-summary')).toContainText('Average CPU');
      await expect(warningMetricRow).toContainText('76%');
      await expect(warningMetricRow).toContainText('61%');
      await expect(warningMetricRow).toContainText('Warning');
    });

    await expectCleanRun(dashboardApi, browserErrors);
  });

  test('builds an auto-scaling policy with dynamic rules and live cost', async ({ page }) => {
    const browserErrors = captureBrowserErrors(page);
    const dashboardApi = await mockDashboardApi(page);

    await test.step('open the auto-scaling policy builder', async () => {
      await page.goto('/auto-scaling');

      await expect(page.getByRole('heading', { name: 'Create Auto-Scaling Policy' })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Create Scaling Policy' })).toBeDisabled();
      await expect(page.getByTestId('estimated-cost')).toContainText('$50');
    });

    await test.step('configure base capacity and a dynamic scaling rule', async () => {
      await page.getByPlaceholder('e.g. Production Web Tier').fill('Production Web Tier');
      await page.getByTestId('instance-type-select').selectOption('m5.large');
      await page.getByTestId('base-nodes-input').fill('3');

      await expect(page.getByTestId('estimated-cost')).toContainText('$360');

      await page.getByRole('button', { name: 'Add Rule' }).click();

      const scalingRule = page.getByTestId('scaling-rule');

      await expect(scalingRule).toBeVisible();
      await scalingRule.getByTestId('rule-metric-select').selectOption('RAM');
      await scalingRule.getByTestId('rule-operator-select').selectOption('<');
      await scalingRule.getByTestId('rule-threshold-input').fill('65');
      await scalingRule.getByTestId('rule-adjustment-input').fill('-1');
    });

    await test.step('submit a valid scaling policy', async () => {
      const dialogHandled = page.waitForEvent('dialog').then(async (dialog) => {
        expect(dialog.message()).toContain('Policy saved successfully');
        await dialog.accept();
      });

      await page.getByRole('button', { name: 'Create Scaling Policy' }).click();
      await dialogHandled;
    });

    await expectCleanRun(dashboardApi, browserErrors);
  });

  test('keeps auto-scaling submit disabled while a new rule is incomplete', async ({ page }) => {
    const browserErrors = captureBrowserErrors(page);
    const dashboardApi = await mockDashboardApi(page);

    await test.step('open the auto-scaling policy builder with a valid base policy', async () => {
      await page.goto('/auto-scaling');

      await page.getByPlaceholder('e.g. Production Web Tier').fill('Production Web Tier');
      await expect(page.getByRole('button', { name: 'Create Scaling Policy' })).toBeEnabled();
    });

    await test.step('add an incomplete dynamic rule', async () => {
      await page.getByRole('button', { name: 'Add Rule' }).click();

      await expect(page.getByTestId('scaling-rule')).toBeVisible();
      await expect(page.getByRole('button', { name: 'Create Scaling Policy' })).toBeDisabled();
    });

    await expectCleanRun(dashboardApi, browserErrors);
  });
});

async function mockDashboardApi(page: Page, options: { readonly metrics?: readonly MetricFixture[] } = {}): Promise<DashboardApiMock> {
  const unexpectedApiRequests: string[] = [];
  const mockedMetrics = options.metrics ?? metricApiFixtures;

  await page.route(/https?:\/\/(?:localhost|127\.0\.0\.1):3000\/.*/, async (route) => {
    const url = new URL(route.request().url());

    if (url.pathname === '/servers') {
      await fulfillJson(route, serverApiFixtures);
      return;
    }

    if (url.pathname === '/metrics') {
      const selectedServerId = url.searchParams.get('serverId');
      const responseBody = selectedServerId ? mockedMetrics.filter((metric) => metric.serverId === selectedServerId) : mockedMetrics;

      await fulfillJson(route, responseBody);
      return;
    }

    unexpectedApiRequests.push(route.request().url());
    await route.abort('failed');
  });

  return {
    unexpectedRequests: unexpectedApiRequests,
  };
}

async function fulfillJson(route: Route, body: unknown): Promise<void> {
  await route.fulfill({
    status: 200,
    headers: {
      'access-control-allow-origin': '*',
      'content-type': 'application/json',
    },
    body: JSON.stringify(body),
  });
}

function captureBrowserErrors(page: Page): readonly string[] {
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

async function expectCleanRun(dashboardApi: DashboardApiMock, browserErrors: readonly string[]): Promise<void> {
  await test.step('assert no runtime or API contract regressions', async () => {
    expect(dashboardApi.unexpectedRequests).toEqual([]);
    expect(browserErrors).toEqual([]);
  });
}
