import type { Metric } from '@dashboard/models/metric.model';
import type { Server } from '@dashboard/models/server.model';

export interface HeatmapGrid {
  readonly columns: readonly HeatmapColumn[];
  readonly rows: readonly HeatmapRow[];
}

export interface HeatmapColumn {
  readonly key: string;
  readonly label: string;
}

export interface HeatmapRow {
  readonly server: Server;
  readonly cells: readonly HeatmapCell[];
}

export interface HeatmapCell {
  readonly key: string;
  readonly title: string;
  readonly metric: Metric | null;
}
