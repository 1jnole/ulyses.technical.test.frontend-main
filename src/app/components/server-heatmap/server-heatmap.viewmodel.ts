import { Metric } from '../../models/metric.model';
import { Server } from '../../models/server.model';

export type ServerId = Server['id'];
export type DateKey = string;
export type MetricIndex = Map<ServerId, Map<DateKey, Metric>>;

export interface HeatmapColumn {
  dateKey: DateKey;
  label: string;
}

export interface HeatmapCell {
  key: string;
  serverId: ServerId;
  dateKey: DateKey;
  metric: Metric | null;
  status: Metric['status'] | null;
}

export interface HeatmapRow {
  server: Server;
  cells: HeatmapCell[];
}

export interface HeatmapViewModel {
  columns: HeatmapColumn[];
  rows: HeatmapRow[];
  metricIndex: MetricIndex;
}

export function buildHeatmapViewModel(
  servers: ReadonlyArray<Server>,
  metrics: ReadonlyArray<Metric>
): HeatmapViewModel {
  const metricIndex: MetricIndex = new Map();
  const dateKeys = new Set<DateKey>();

  for (const metric of metrics) {
    const dateKey = toDateKey(metric.timestamp);
    dateKeys.add(dateKey);

    const serverMetrics = metricIndex.get(metric.serverId) ?? new Map<DateKey, Metric>();
    serverMetrics.set(dateKey, metric);
    metricIndex.set(metric.serverId, serverMetrics);
  }

  const columns = [...dateKeys]
    .sort()
    .map((dateKey): HeatmapColumn => ({
      dateKey,
      label: dateKey
    }));

  const rows = servers.map((server): HeatmapRow => {
    const serverMetrics = metricIndex.get(server.id);
    const cells = columns.map((column): HeatmapCell => {
      const metric = serverMetrics?.get(column.dateKey) ?? null;

      return {
        key: `${server.id}:${column.dateKey}`,
        serverId: server.id,
        dateKey: column.dateKey,
        metric,
        status: metric?.status ?? null
      };
    });

    return {
      server,
      cells
    };
  });

  return {
    columns,
    rows,
    metricIndex
  };
}

function toDateKey(timestamp: string): DateKey {
  return timestamp.slice(0, 10);
}
