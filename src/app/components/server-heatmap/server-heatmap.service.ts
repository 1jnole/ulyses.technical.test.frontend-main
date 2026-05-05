import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, forkJoin, map } from 'rxjs';
import { Metric } from '../../models/metric.model';
import { Server } from '../../models/server.model';
import { HeatmapViewModel, buildHeatmapViewModel } from './server-heatmap.viewmodel';

@Injectable({
  providedIn: 'root'
})
export class ServerHeatmapService {
  private readonly http = inject(HttpClient);

  loadHeatmap(): Observable<HeatmapViewModel> {
    return forkJoin({
      servers: this.http.get<Server[]>('http://localhost:3000/servers'),
      metrics: this.http.get<Metric[]>('http://localhost:3000/metrics')
    }).pipe(
      map(({ servers, metrics }) => buildHeatmapViewModel(servers, metrics))
    );
  }
}
