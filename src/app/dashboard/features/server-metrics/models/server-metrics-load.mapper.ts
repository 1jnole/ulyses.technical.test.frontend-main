import type { Metric } from '@dashboard/models/metric.model';
import type { MetricsLoadResult } from '@dashboard/features/server-metrics/models/server-metrics-load.model';

const VISIBLE_METRICS_ROW_LIMIT = 5;

export function mapMetricsToResult(serverId: string, metrics: readonly Metric[]): MetricsLoadResult {
  if (metrics.length === 0) {
    return {
      kind: 'empty',
      serverId,
    };
  }

  return {
    kind: 'success',
    serverId,
    tableMetrics: metrics.slice(0, VISIBLE_METRICS_ROW_LIMIT),
  };
}
