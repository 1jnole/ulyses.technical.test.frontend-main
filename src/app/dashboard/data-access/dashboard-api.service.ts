import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { Metric } from '@dashboard/models/metric.model';
import { Server } from '@dashboard/models/server.model';

@Injectable({
  providedIn: 'root'
})
export class DashboardApiService {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = 'http://localhost:3000';

  getServers(): Observable<readonly Server[]> {
    return this.http.get<readonly Server[]>(`${this.apiBaseUrl}/servers`);
  }

  getMetricsByServerId(serverId: string): Observable<readonly Metric[]> {
    const params = new HttpParams().set('serverId', serverId);

    return this.http.get<readonly Metric[]>(`${this.apiBaseUrl}/metrics`, { params });
  }
}
