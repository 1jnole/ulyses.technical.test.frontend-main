import type { Metric } from '@dashboard/models/metric.model';
import type { Server } from '@dashboard/models/server.model';

import type { HeatmapCell, HeatmapColumn, HeatmapGrid, HeatmapRow } from './heatmap-grid.model';

interface HeatmapIndex {
  readonly dateKeys: ReadonlySet<string>;
  readonly metricLookup: ReadonlyMap<string, ReadonlyMap<string, Metric>>;
}

const dayLabelFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});

/**
 * Builds the render-ready heatmap from the flat API responses.
 *
 * Metrics are indexed by server id and day before cells are created, so each
 * server/day lookup is a Map read instead of a scan over the full metrics list.
 */
export function createHeatmapGrid(servers: readonly Server[], metrics: readonly Metric[]): HeatmapGrid {
  const index = indexMetrics(metrics);
  const columns = createColumns(index.dateKeys);

  return {
    columns,
    rows: createHeatmapRows(servers, columns, index.metricLookup),
  };
}

/**
 * Turns unique metric dates into the heatmap header columns.
 *
 * Sorting happens only on the small set of unique dates, not on the full metric
 * list, so unordered API data still renders chronologically without extra row
 * work.
 */
function createColumns(dateKeys: ReadonlySet<string>): readonly HeatmapColumn[] {
  // Sort only the unique day keys used by the header; metric inputs stay untouched.
  const sortedDateKeys = Array.from(dateKeys).sort((firstDateKey, secondDateKey) => firstDateKey.localeCompare(secondDateKey));

  return sortedDateKeys.map((dateKey) => ({
    key: dateKey,
    label: dayLabelFormatter.format(new Date(`${dateKey}T00:00:00.000Z`)),
  }));
}

/**
 * Creates the date keys and 2D lookup in one pass: server id first, day second.
 *
 * Lookup shape:
 *
 * server id -> day key -> latest metric for that server/day
 *
 * The Map is mutable only while this function builds the index. It is returned
 * as readonly because the rest of the heatmap should only read prepared data.
 */
function indexMetrics(metrics: readonly Metric[]): HeatmapIndex {
  const dateKeys = new Set<string>();
  const metricLookup = new Map<string, Map<string, Metric>>();

  for (const metric of metrics) {
    const dateKey = getDateKeyFromTimestamp(metric.timestamp);
    dateKeys.add(dateKey);

    // Create the inner day lookup the first time we see a server.
    let metricsByDay = metricLookup.get(metric.serverId);

    if (metricsByDay === undefined) {
      metricsByDay = new Map<string, Metric>();
      metricLookup.set(metric.serverId, metricsByDay);
    }

    keepLatestMetricForDay(metricsByDay, dateKey, metric);
  }

  return {
    dateKeys,
    metricLookup,
  };
}

/**
 * One server can theoretically receive more than one metric for the same day.
 * The cell keeps the latest timestamp so the visible state is deterministic.
 */
function keepLatestMetricForDay(metricsByDay: Map<string, Metric>, dateKey: string, metric: Metric): void {
  const existingMetric = metricsByDay.get(dateKey);

  if (existingMetric === undefined || metric.timestamp > existingMetric.timestamp) {
    metricsByDay.set(dateKey, metric);
  }
}

/**
 * Creates the render-ready row and cell objects consumed by the Angular
 * template. After indexing, each server/day cell is resolved with two Map reads.
 */
function createHeatmapRows(
  servers: readonly Server[],
  columns: readonly HeatmapColumn[],
  metricsByServerAndDay: ReadonlyMap<string, ReadonlyMap<string, Metric>>,
): readonly HeatmapRow[] {
  return servers.map((server) => ({
    server,
    cells: columns.map((column) => createHeatmapCell(server, column, metricsByServerAndDay)),
  }));
}

function createHeatmapCell(
  server: Server,
  column: HeatmapColumn,
  metricsByServerAndDay: ReadonlyMap<string, ReadonlyMap<string, Metric>>,
): HeatmapCell {
  const cellKey = createHeatmapCellKey(server.id, column.key);
  const metric = metricsByServerAndDay.get(server.id)?.get(column.key) ?? null;

  return {
    key: cellKey,
    title: metric?.timestamp ?? `${server.hostname} - ${column.label}`,
    metric,
  };
}

function createHeatmapCellKey(serverId: string, dateKey: string): string {
  return `${serverId}:${dateKey}`;
}

function getDateKeyFromTimestamp(timestamp: string): string {
  return timestamp.slice(0, 10);
}
