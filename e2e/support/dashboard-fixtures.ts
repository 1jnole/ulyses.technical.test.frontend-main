export type ServerFixture = {
  readonly id: string;
  readonly hostname: string;
  readonly region: string;
  readonly type: string;
};

export type MetricFixture = {
  readonly id: string;
  readonly serverId: string;
  readonly timestamp: string;
  readonly cpuUsage: number;
  readonly ramUsage: number;
  readonly status: 'Healthy' | 'Warning' | 'Critical';
};

export const serverApiFixtures: readonly ServerFixture[] = [
  { id: 'server-a', hostname: 'api-01', region: 'eu-west-1', type: 'm5.large' },
  { id: 'server-b', hostname: 'worker-01', region: 'us-east-1', type: 't3.medium' },
];

export const healthyMetricFixture: MetricFixture = {
  id: 'metric-healthy',
  serverId: 'server-a',
  timestamp: '2026-01-01T00:00:00.000Z',
  cpuUsage: 35,
  ramUsage: 44,
  status: 'Healthy',
};

export const warningMetricFixture: MetricFixture = {
  id: 'metric-warning',
  serverId: 'server-a',
  timestamp: '2026-01-02T00:00:00.000Z',
  cpuUsage: 76,
  ramUsage: 61,
  status: 'Warning',
};

export const criticalMetricFixture: MetricFixture = {
  id: 'metric-critical',
  serverId: 'server-b',
  timestamp: '2026-01-01T00:00:00.000Z',
  cpuUsage: 93,
  ramUsage: 88,
  status: 'Critical',
};

export const metricApiFixtures: readonly MetricFixture[] = [healthyMetricFixture, warningMetricFixture, criticalMetricFixture];
