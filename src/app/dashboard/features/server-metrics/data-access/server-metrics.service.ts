import { Injectable, inject } from '@angular/core';
import { Observable, finalize, of, shareReplay, tap } from 'rxjs';

import { DashboardApiService } from '@dashboard/data-access/dashboard-api.service';
import { Metric } from '@dashboard/models/metric.model';

@Injectable({
  providedIn: 'root',
})
export class ServerMetricsService {
  private readonly api = inject(DashboardApiService);

  // Stores metrics that already finished loading.
  private readonly resolvedMetricsCache = new Map<string, readonly Metric[]>();

  // Stores requests that are still in progress.
  private readonly pendingMetricsRequests = new Map<string, Observable<readonly Metric[]>>();

  // Reuses the shared servers request from the API service.
  readonly servers$ = this.api.getServers();


  /**
   * Gets metrics for a server by checking resolved cache first, then pending
   * requests, and finally falling back to a new backend request.
   */

  getMetricsByServerId(serverId: string): Observable<readonly Metric[]> {
    // First, try to return already cached metrics.
    const resolvedMetrics = this.resolvedMetricsCache.get(serverId);

    if (resolvedMetrics !== undefined) {
      return of(resolvedMetrics);
    }

    // If the request is already running, reuse it.
    const pendingRequest = this.pendingMetricsRequests.get(serverId);

    // If I already have the data stored for that server, I return it from memory.”
    if (pendingRequest !== undefined) {
      return pendingRequest;
    }

    // Otherwise, create a new backend request.
    return this.createMetricsRequest(serverId);
  }


  /**
   * Starts a shared backend request and keeps cache/pending state in sync.
   */
  private createMetricsRequest(serverId: string): Observable<readonly Metric[]> {
    const request$ = this.api.getMetricsByServerId(serverId).pipe(
      // Cache the response once it arrives.
      tap((metrics) => {
        this.resolvedMetricsCache.set(serverId, metrics);
      }),

      // Remove the request from the pending map when it finishes.
      finalize(() => {
        this.pendingMetricsRequests.delete(serverId);
      }),

      // Share the same HTTP request between subscribers.
      shareReplay({ bufferSize: 1, refCount: true }),
    );

    // Mark this server request as in progress.
    this.pendingMetricsRequests.set(serverId, request$);

    return request$;
  }
}
