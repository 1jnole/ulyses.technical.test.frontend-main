import { AsyncPipe, DatePipe } from '@angular/common';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { ChangeDetectionStrategy, Component, TrackByFunction, inject, signal } from '@angular/core';
import { Observable, catchError, forkJoin, map, of } from 'rxjs';

import { DashboardApiService } from '@dashboard/data-access/dashboard-api.service';
import type { Metric } from '@dashboard/models/metric.model';

import { ServerHeatmapDetailComponent } from './server-heatmap-detail/server-heatmap-detail.component';
import { createHeatmapGrid } from './models/heatmap-grid.mapper';
import type { HeatmapGrid, HeatmapRow } from './models/heatmap-grid.model';

type HeatmapGridLoadResult = { readonly status: 'ready'; readonly grid: HeatmapGrid } | { readonly status: 'error' };

@Component({
  selector: 'app-server-heatmap',
  imports: [AsyncPipe, DatePipe, ScrollingModule, ServerHeatmapDetailComponent],
  templateUrl: './server-heatmap.component.html',
  styleUrl: './server-heatmap.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ServerHeatmapComponent {
  private readonly dashboardApi = inject(DashboardApiService);

  protected readonly heatmapGridResult$ = this.loadHeatmapGrid();

  protected readonly selectedCell = signal<Metric | null>(null);

  protected readonly trackHeatmapRow: TrackByFunction<HeatmapRow> = (_index, row) => row.server.id;

  /**
   * CDK virtualizes the table body separately from the header, so the header
   * needs this small DOM sync to stay horizontally aligned with the cells.
   */
  protected copyHorizontalScrollToHeader(event: Event, heatmapHeader: HTMLElement): void {
    if (event.target instanceof HTMLElement) {
      heatmapHeader.scrollLeft = event.target.scrollLeft;
    }
  }

  protected onCellClick(metric: Metric): void {
    this.selectedCell.set(metric);
  }

  protected closeModal(): void {
    this.selectedCell.set(null);
  }

  private loadHeatmapGrid(): Observable<HeatmapGridLoadResult> {
    return forkJoin([this.dashboardApi.getServers(), this.dashboardApi.getMetrics()]).pipe(
      map(
        ([servers, metrics]): HeatmapGridLoadResult => ({
          status: 'ready',
          grid: createHeatmapGrid(servers, metrics),
        }),
      ),
      catchError(() => of({ status: 'error' } satisfies HeatmapGridLoadResult)),
    );
  }
}
