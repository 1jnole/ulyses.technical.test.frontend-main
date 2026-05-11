import { expect, test } from '@playwright/test';

import { captureBrowserErrors, expectCleanRun, mockDashboardApi } from './support/dashboard-api.mock';
import { healthyMetricFixture } from './support/dashboard-fixtures';

test.describe('Infrastructure dashboard acceptance', () => {
  test('renders the heatmap and opens a metric detail', async ({ page }) => {
    const browserErrors = captureBrowserErrors(page);
    const dashboardApi = await mockDashboardApi(page, { metrics: [healthyMetricFixture] });

    await test.step('open the default dashboard route', async () => {
      await page.goto('/');

      await expect(page).toHaveURL(/\/heatmap$/);
      await expect(page.getByRole('heading', { name: 'UlysesSuite' })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Heatmap Grid' })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Auto-Scaling' })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Server Metrics' })).toBeVisible();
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
      await page.goto('/');
      await page.getByRole('link', { name: 'Server Metrics' }).click();

      await expect(page).toHaveURL(/\/server-metrics$/);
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
      await page.goto('/');
      await page.getByRole('link', { name: 'Auto-Scaling' }).click();

      await expect(page).toHaveURL(/\/auto-scaling$/);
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
