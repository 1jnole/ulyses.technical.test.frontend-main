import { Injectable, inject } from '@angular/core';
import { Observable, defer, finalize, of, shareReplay, tap } from 'rxjs';

import { DashboardApiService } from '@dashboard/data-access/dashboard-api.service';
import { Metric } from '@dashboard/models/metric.model';

@Injectable({
  providedIn: 'root'
})
export class ServerMetricsService {
  private readonly api = inject(DashboardApiService);
  private readonly resolvedMetricsCache = new Map<string, readonly Metric[]>();
  private readonly pendingMetricsRequests = new Map<string, Observable<readonly Metric[]>>();

  readonly servers$ = defer(() => this.api.getServers()).pipe(
    shareReplay({ bufferSize: 1, refCount: true })
  );

  getMetricsByServerId(serverId: string): Observable<readonly Metric[]> {
    const resolvedMetrics = this.resolvedMetricsCache.get(serverId);

    if (resolvedMetrics !== undefined) {
      return of(resolvedMetrics);
    }

    const pendingRequest = this.pendingMetricsRequests.get(serverId);

    if (pendingRequest !== undefined) {
      return pendingRequest;
    }

    return this.createMetricsRequest(serverId);
  }

  private createMetricsRequest(serverId: string): Observable<readonly Metric[]> {
    const request$ = this.api.getMetricsByServerId(serverId).pipe(
      tap(metrics => {
        this.resolvedMetricsCache.set(serverId, metrics);
      }),
      finalize(() => {
        this.pendingMetricsRequests.delete(serverId);
      }),
      shareReplay({ bufferSize: 1, refCount: true })
    );

    this.pendingMetricsRequests.set(serverId, request$);

    return request$;
  }
}
