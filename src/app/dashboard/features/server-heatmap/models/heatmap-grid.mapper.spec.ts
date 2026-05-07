import { Metric } from '@dashboard/models/metric.model';
import { Server } from '@dashboard/models/server.model';

import { createHeatmapGrid } from './heatmap-grid.mapper';

describe('createHeatmapGrid', () => {
  const servers: readonly Server[] = [
    { id: 'server-a', hostname: 'api-01', region: 'eu-west-1', type: 'm5.large' },
    { id: 'server-b', hostname: 'worker-01', region: 'us-east-1', type: 't3.medium' }
  ];

  const metrics: readonly Metric[] = [
    {
      id: 'metric-warning',
      serverId: 'server-a',
      timestamp: '2026-01-03T00:00:00.000Z',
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

  it('creates chronological date columns from unordered metrics', () => {
    const grid = createHeatmapGrid(servers, metrics);

    expect(grid.columns.map(column => column.key)).toEqual(['2026-01-01', '2026-01-03']);
    expect(grid.columns.map(column => column.label)).toEqual(['Jan 1', 'Jan 3']);
  });

  it('creates one stable cell per server and date column', () => {
    const grid = createHeatmapGrid(servers, metrics);

    expect(grid.rows.map(row => row.server.id)).toEqual(['server-a', 'server-b']);
    expect(grid.rows[0].cells.map(cell => cell.key)).toEqual([
      'server-a:2026-01-01',
      'server-a:2026-01-03'
    ]);
    expect(grid.rows[1].cells.map(cell => cell.key)).toEqual([
      'server-b:2026-01-01',
      'server-b:2026-01-03'
    ]);
  });

  it('keeps missing server and date combinations as neutral cells', () => {
    const grid = createHeatmapGrid(servers, metrics);
    const missingCell = grid.rows[1].cells[1];

    expect(missingCell.metric).toBeNull();
    expect(missingCell.title).toBe('worker-01 - Jan 3');
  });

  it('keeps matching metrics on populated cells', () => {
    const grid = createHeatmapGrid(servers, metrics);
    const healthyCell = grid.rows[0].cells[0];
    const warningCell = grid.rows[0].cells[1];
    const criticalCell = grid.rows[1].cells[0];

    expect(healthyCell.metric?.id).toBe('metric-healthy');
    expect(healthyCell.metric?.status).toBe('Healthy');

    expect(warningCell.metric?.id).toBe('metric-warning');
    expect(warningCell.metric?.status).toBe('Warning');

    expect(criticalCell.metric?.id).toBe('metric-critical');
    expect(criticalCell.metric?.status).toBe('Critical');
  });

  it('keeps the latest metric for the same server and date', () => {
    const duplicateMetrics: readonly Metric[] = [
      {
        id: 'metric-newer',
        serverId: 'server-a',
        timestamp: '2026-01-01T18:00:00.000Z',
        cpuUsage: 82,
        ramUsage: 74,
        status: 'Warning'
      },
      {
        id: 'metric-older',
        serverId: 'server-a',
        timestamp: '2026-01-01T08:00:00.000Z',
        cpuUsage: 35,
        ramUsage: 44,
        status: 'Healthy'
      }
    ];

    const grid = createHeatmapGrid([servers[0]], duplicateMetrics);

    expect(grid.rows[0].cells[0].metric?.id).toBe('metric-newer');
  });

  it('does not mutate server or metric inputs', () => {
    const serversBefore = [...servers];
    const metricsBefore = [...metrics];

    createHeatmapGrid(servers, metrics);

    expect(servers).toEqual(serversBefore);
    expect(metrics).toEqual(metricsBefore);
  });
});
