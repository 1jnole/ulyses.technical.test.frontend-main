import { Metric } from '../../models/metric.model';
import { Server } from '../../models/server.model';
import { buildHeatmapViewModel } from './server-heatmap.viewmodel';

describe('buildHeatmapViewModel', () => {
  const servers: Server[] = [
    { id: 'server-a', hostname: 'server-a', region: 'eu-central-1', type: 'm5.large' },
    { id: 'server-b', hostname: 'server-b', region: 'eu-central-1', type: 'm5.large' }
  ];

  const metric = (
    id: string,
    serverId: string,
    timestamp: string,
    status: Metric['status'] = 'Healthy'
  ): Metric => ({
    id,
    serverId,
    timestamp,
    cpuUsage: 50,
    ramUsage: 40,
    status
  });

  it('creates sorted date columns and stable server rows from unsorted metrics', () => {
    const viewModel = buildHeatmapViewModel(servers, [
      metric('m2', 'server-a', '2026-01-03T00:00:00.000Z', 'Critical'),
      metric('m1', 'server-a', '2026-01-01T00:00:00.000Z', 'Healthy'),
      metric('m3', 'server-b', '2026-01-02T00:00:00.000Z', 'Warning')
    ]);

    expect(viewModel.columns.map(column => column.dateKey)).toEqual([
      '2026-01-01',
      '2026-01-02',
      '2026-01-03'
    ]);
    expect(viewModel.rows.map(row => row.server.id)).toEqual(['server-a', 'server-b']);
    expect(viewModel.rows.every(row => row.cells.length === 3)).toBeTrue();
  });

  it('pre-resolves cells and leaves missing server/day metrics empty', () => {
    const viewModel = buildHeatmapViewModel(servers, [
      metric('m1', 'server-a', '2026-01-01T00:00:00.000Z', 'Healthy'),
      metric('m2', 'server-b', '2026-01-02T00:00:00.000Z', 'Critical')
    ]);

    const [serverARow, serverBRow] = viewModel.rows;

    expect(serverARow.cells.map(cell => cell.metric?.id ?? null)).toEqual(['m1', null]);
    expect(serverBRow.cells.map(cell => cell.metric?.id ?? null)).toEqual([null, 'm2']);
    expect(serverARow.cells[0].key).toBe('server-a:2026-01-01');
    expect(serverBRow.cells[1].status).toBe('Critical');
  });

  it('keeps an indexed metric lookup for O(1) server/day access', () => {
    const viewModel = buildHeatmapViewModel(servers, [
      metric('m1', 'server-a', '2026-01-01T00:00:00.000Z', 'Warning')
    ]);

    expect(viewModel.metricIndex.get('server-a')?.get('2026-01-01')?.id).toBe('m1');
    expect(viewModel.metricIndex.get('server-b')?.get('2026-01-01')).toBeUndefined();
  });
});
