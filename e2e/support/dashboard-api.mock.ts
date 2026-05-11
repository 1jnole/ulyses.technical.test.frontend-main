import { expect, test, type Page, type Route } from '@playwright/test';

import { metricApiFixtures, serverApiFixtures, type MetricFixture, type ServerFixture } from './dashboard-fixtures';

type DashboardApiMockOptions = {
  readonly metrics?: readonly MetricFixture[];
  readonly servers?: readonly ServerFixture[];
};

export type DashboardApiMock = {
  readonly unexpectedRequests: readonly string[];
};

export async function mockDashboardApi(page: Page, options: DashboardApiMockOptions = {}): Promise<DashboardApiMock> {
  const unexpectedApiRequests: string[] = [];
  const mockedServers = options.servers ?? serverApiFixtures;
  const mockedMetrics = options.metrics ?? metricApiFixtures;

  await page.route(/https?:\/\/(?:localhost|127\.0\.0\.1):3000\/.*/, async (route) => {
    const url = new URL(route.request().url());

    if (url.pathname === '/servers') {
      await fulfillJson(route, mockedServers);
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

export function captureBrowserErrors(page: Page): readonly string[] {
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

export async function expectCleanRun(dashboardApi: DashboardApiMock, browserErrors: readonly string[]): Promise<void> {
  await test.step('assert no runtime or API contract regressions', async () => {
    expect(dashboardApi.unexpectedRequests).toEqual([]);
    expect(browserErrors).toEqual([]);
  });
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
