import type { Metric } from '@dashboard/models/metric.model';
import type { Server } from '@dashboard/models/server.model';
import type {
  MetricsLoadResult,
  ServerListLoadResult
} from '@dashboard/features/server-metrics/models/server-metrics-load.model';

const VISIBLE_METRICS_ROW_LIMIT = 5;

export function createServerListResult(servers: readonly Server[]): ServerListLoadResult {
  return {
    kind: 'success',
    servers
  };
}

export function createMetricsLoadingResult(serverId: string): MetricsLoadResult {
  return {
    kind: 'loading',
    serverId
  };
}

export function createMetricsErrorResult(serverId: string): MetricsLoadResult {
  return {
    kind: 'error',
    serverId,
    message: 'Unable to load metrics for the selected server.'
  };
}

export function mapMetricsToResult(
  serverId: string,
  metrics: readonly Metric[]
): MetricsLoadResult {
  if (metrics.length === 0) {
    return {
      kind: 'empty',
      serverId
    };
  }

  return {
    kind: 'success',
    serverId,
    tableMetrics: metrics.slice(0, VISIBLE_METRICS_ROW_LIMIT)
  };
}
