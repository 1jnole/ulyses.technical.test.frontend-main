import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, shareReplay } from 'rxjs';

import type { Metric } from '@dashboard/models/metric.model';
import type { Server } from '@dashboard/models/server.model';

@Injectable({
  providedIn: 'root',
})
export class DashboardApiService {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = 'http://localhost:3000';

  //ShareReplay --> Refcount to stop connection, bufferSize: Saves the latest emited value
  private readonly serversRequest$: Observable<readonly Server[]> = this.http
    .get<readonly Server[]>(`${this.apiBaseUrl}/servers`)
    .pipe(shareReplay({ bufferSize: 1, refCount: false }));

  getServers(): Observable<readonly Server[]> {
    return this.serversRequest$;
  }

  getMetricsByServerId(serverId: string): Observable<readonly Metric[]> {
    const params = new HttpParams().set('serverId', serverId);

    return this.http.get<readonly Metric[]>(`${this.apiBaseUrl}/metrics`, { params });
  }

  getMetrics(): Observable<readonly Metric[]> {
    return this.http.get<readonly Metric[]>(`${this.apiBaseUrl}/metrics`);
  }
}
