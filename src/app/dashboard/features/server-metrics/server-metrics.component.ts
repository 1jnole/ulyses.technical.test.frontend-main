import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Observable, catchError, distinctUntilChanged, map, of, startWith, switchMap } from 'rxjs';

import type { MetricsLoadResult, ServerListLoadResult } from '@dashboard/features/server-metrics/models/server-metrics-load.model';
import { ServerMetricsService } from '@dashboard/features/server-metrics/data-access/server-metrics.service';
import {
  createMetricsErrorResult,
  createMetricsLoadingResult,
  createServerListResult,
  mapMetricsToResult,
} from '@dashboard/features/server-metrics/models/server-metrics-load.mapper';

@Component({
  selector: 'app-server-metrics',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './server-metrics.component.html',
  styleUrl: './server-metrics.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ServerMetricsComponent {
  private readonly serverMetricsService = inject(ServerMetricsService);

  protected readonly selectedServerControl = new FormControl<string>('', { nonNullable: true });

  protected readonly serverListResult$ = this.serverMetricsService.servers$.pipe(
    map((servers) => createServerListResult(servers)),
    catchError(() => of({ kind: 'error', servers: [] } satisfies ServerListLoadResult)),
    startWith({ kind: 'loading', servers: [] } satisfies ServerListLoadResult),
  );

  protected readonly metricsResult$ = this.selectedServerControl.valueChanges.pipe(
    startWith(this.selectedServerControl.value),
    distinctUntilChanged(),
    switchMap((serverId) => this.loadMetricsForServer(serverId)),
  );

  private loadMetricsForServer(serverId: string): Observable<MetricsLoadResult> {
    if (!serverId) {
      return of({ kind: 'idle' } satisfies MetricsLoadResult);
    }

    const metricsResult$ = this.serverMetricsService.getMetricsByServerId(serverId).pipe(
      map((metrics) => mapMetricsToResult(serverId, metrics)),
      catchError(() => of(createMetricsErrorResult(serverId))),
    );

    return metricsResult$.pipe(startWith(createMetricsLoadingResult(serverId)));
  }
}
