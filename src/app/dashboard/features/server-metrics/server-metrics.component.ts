import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { AsyncPipe, DatePipe } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Observable, catchError, distinctUntilChanged, map, of, startWith, switchMap } from 'rxjs';

import type { MetricsLoadResult, ServerListLoadResult } from '@dashboard/features/server-metrics/models/server-metrics-load.model';
import { ServerMetricsService } from '@dashboard/features/server-metrics/data-access/server-metrics.service';
import { mapMetricsToResult } from '@dashboard/features/server-metrics/models/server-metrics-load.mapper';

const SERVER_LIST_LOADING_RESULT: ServerListLoadResult = { kind: 'loading', servers: [] };
const SERVER_LIST_ERROR_RESULT: ServerListLoadResult = { kind: 'error', servers: [] };
const METRICS_LOAD_ERROR_MESSAGE = 'Unable to load metrics for the selected server.';

@Component({
  selector: 'app-server-metrics',
  imports: [AsyncPipe, DatePipe, ReactiveFormsModule],
  templateUrl: './server-metrics.component.html',
  styleUrl: './server-metrics.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ServerMetricsComponent {
  private readonly serverMetricsService = inject(ServerMetricsService);

  protected readonly selectedServerControl = new FormControl<string>('', { nonNullable: true });

  protected readonly serverListResult$ = this.serverMetricsService.servers$.pipe(
    map((servers): ServerListLoadResult => ({ kind: 'success', servers })),
    catchError(() => of(SERVER_LIST_ERROR_RESULT)),
    startWith(SERVER_LIST_LOADING_RESULT),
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
      catchError(() =>
        of({
          kind: 'error',
          serverId,
          message: METRICS_LOAD_ERROR_MESSAGE,
        } satisfies MetricsLoadResult),
      ),
    );

    return metricsResult$.pipe(startWith({ kind: 'loading', serverId } satisfies MetricsLoadResult));
  }
}
