import { CommonModule } from '@angular/common';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { ChangeDetectionStrategy, Component, TrackByFunction, inject, signal } from '@angular/core';
import { Observable, catchError, forkJoin, map, of } from 'rxjs';

import { DashboardApiService } from '@dashboard/data-access/dashboard-api.service';
import type { Metric } from '@dashboard/models/metric.model';

import { createHeatmapGrid } from './models/heatmap-grid.mapper';
import type { HeatmapGrid, HeatmapRow } from './models/heatmap-grid.model';

type HeatmapGridLoadResult = { readonly status: 'ready'; readonly grid: HeatmapGrid } | { readonly status: 'error' };

@Component({
  selector: 'app-server-heatmap',
  standalone: true,
  imports: [CommonModule, ScrollingModule],
  templateUrl: './server-heatmap.component.html',
  styleUrl: './server-heatmap.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ServerHeatmapComponent {
  private readonly dashboardApi = inject(DashboardApiService);

  readonly heatmapGridResult$ = this.loadHeatmapGrid();

  readonly selectedCell = signal<Metric | null>(null);

  readonly trackHeatmapRow: TrackByFunction<HeatmapRow> = (_index, row) => row.server.id;

  private loadHeatmapGrid(): Observable<HeatmapGridLoadResult> {
    return forkJoin({
      servers: this.dashboardApi.getServers(),
      metrics: this.dashboardApi.getMetrics(),
    }).pipe(
      map(
        ({ servers, metrics }): HeatmapGridLoadResult => ({
          status: 'ready',
          grid: createHeatmapGrid(servers, metrics),
        }),
      ),
      catchError(() => of({ status: 'error' } satisfies HeatmapGridLoadResult)),
    );
  }

  syncHeatmapHeaderScroll(event: Event, heatmapHeader: HTMLElement): void {
    if (event.target instanceof HTMLElement) {
      heatmapHeader.scrollLeft = event.target.scrollLeft;
    }
  }

  onCellClick(metric: Metric): void {
    this.selectedCell.set(metric);
  }

  closeModal(): void {
    this.selectedCell.set(null);
  }
}
