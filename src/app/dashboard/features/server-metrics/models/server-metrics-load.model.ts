import type { Metric } from '@dashboard/models/metric.model';
import type { Server } from '@dashboard/models/server.model';

export type ServerListLoadKind = 'loading' | 'success' | 'error';

export interface ServerListLoadResult {
  readonly kind: ServerListLoadKind;
  readonly servers: readonly Server[];
}

export type MetricsLoadResult =
  | { readonly kind: 'idle' }
  | { readonly kind: 'loading'; readonly serverId: string }
  | {
      readonly kind: 'success';
      readonly serverId: string;
      readonly tableMetrics: readonly Metric[];
    }
  | { readonly kind: 'empty'; readonly serverId: string }
  | { readonly kind: 'error'; readonly serverId: string; readonly message: string };
