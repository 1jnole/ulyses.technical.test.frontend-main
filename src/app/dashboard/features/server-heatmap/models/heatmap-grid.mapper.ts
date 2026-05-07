import type { Metric } from '@dashboard/models/metric.model';
import type { Server } from '@dashboard/models/server.model';

import type { HeatmapCell, HeatmapColumn, HeatmapGrid, HeatmapRow } from './heatmap-grid.model';

const dayLabelFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC'
});

/**
 * Builds the render-ready heatmap from the flat API responses.
 *
 * Metrics are indexed by server id and day before cells are created, so each
 * server/day lookup is a Map read instead of a scan over the full metrics list.
 */
export function createHeatmapGrid(
  servers: readonly Server[],
  metrics: readonly Metric[]
): HeatmapGrid {
  const columns = createChronologicalColumnsFromMetrics(metrics);
  const metricsByServerAndDay = indexMetricsByServerAndDay(metrics);

  return {
    columns,
    rows: createHeatmapRows(servers, columns, metricsByServerAndDay)
  };
}

function createChronologicalColumnsFromMetrics(metrics: readonly Metric[]): readonly HeatmapColumn[] {
  const dateKeys = new Set<string>();

  for (const metric of metrics) {
    dateKeys.add(getDateKeyFromTimestamp(metric.timestamp));
  }

  // Sort only the unique day keys used by the header; metric inputs stay untouched.
  const sortedDateKeys = Array.from(dateKeys)
    .sort((firstDateKey, secondDateKey) => firstDateKey.localeCompare(secondDateKey));

  return sortedDateKeys.map(dateKey => ({
    key: dateKey,
    label: dayLabelFormatter.format(new Date(`${dateKey}T00:00:00.000Z`))
  }));
}

/**
 * Creates the 2D lookup used by the grid: server id first, day second.
 *
 * The Map is mutable only while this function builds the index. It is returned
 * as readonly because the rest of the heatmap should only read prepared data.
 */
function indexMetricsByServerAndDay(metrics: readonly Metric[]): ReadonlyMap<string, ReadonlyMap<string, Metric>> {
  const metricsByServerAndDay = new Map<string, Map<string, Metric>>();

  for (const metric of metrics) {
    const dateKey = getDateKeyFromTimestamp(metric.timestamp);
    let metricsByDay = metricsByServerAndDay.get(metric.serverId);

    if (metricsByDay === undefined) {
      metricsByDay = new Map<string, Metric>();
      metricsByServerAndDay.set(metric.serverId, metricsByDay);
    }

    keepLatestMetricForDay(metricsByDay, dateKey, metric);
  }

  return metricsByServerAndDay;
}

/**
 * One server can theoretically receive more than one metric for the same day.
 * The cell keeps the latest timestamp so the visible state is deterministic.
 */
function keepLatestMetricForDay(
  metricsByDay: Map<string, Metric>,
  dateKey: string,
  metric: Metric
): void {
  const currentMetric = metricsByDay.get(dateKey);

  if (currentMetric === undefined || metric.timestamp > currentMetric.timestamp) {
    metricsByDay.set(dateKey, metric);
  }
}

function createHeatmapRows(
  servers: readonly Server[],
  columns: readonly HeatmapColumn[],
  metricsByServerAndDay: ReadonlyMap<string, ReadonlyMap<string, Metric>>
): readonly HeatmapRow[] {
  return servers.map(server => ({
    server,
    cells: columns.map(column => createHeatmapCell(server, column, metricsByServerAndDay))
  }));
}

function createHeatmapCell(
  server: Server,
  column: HeatmapColumn,
  metricsByServerAndDay: ReadonlyMap<string, ReadonlyMap<string, Metric>>
): HeatmapCell {
  const cellKey = createHeatmapCellKey(server.id, column.key);
  const metric = metricsByServerAndDay.get(server.id)?.get(column.key) ?? null;

  return {
    key: cellKey,
    title: metric?.timestamp ?? `${server.hostname} - ${column.label}`,
    metric
  };
}

function createHeatmapCellKey(serverId: string, dateKey: string): string {
  return `${serverId}:${dateKey}`;
}

function getDateKeyFromTimestamp(timestamp: string): string {
  return timestamp.slice(0, 10);
}
