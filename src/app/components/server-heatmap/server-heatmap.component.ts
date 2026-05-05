import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { forkJoin } from 'rxjs';
import { Server } from '../../models/server.model';
import { Metric } from '../../models/metric.model';
import { HeatmapViewModel, buildHeatmapViewModel } from './server-heatmap.viewmodel';

@Component({
  selector: 'app-server-heatmap',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './server-heatmap.component.html',
  styleUrl: './server-heatmap.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ServerHeatmapComponent implements OnInit {
  private http = inject(HttpClient);
  private changeDetectorRef = inject(ChangeDetectorRef);
  
  servers: Server[] = [];
  metrics: Metric[] = [];
  viewModel: HeatmapViewModel = buildHeatmapViewModel([], []);
  selectedCell: Metric | null = null;

  ngOnInit(): void {
    forkJoin({
      servers: this.http.get<Server[]>('http://localhost:3000/servers'),
      metrics: this.http.get<Metric[]>('http://localhost:3000/metrics')
    }).subscribe(({ servers, metrics }) => {
      this.servers = servers;
      this.metrics = metrics;
      this.viewModel = buildHeatmapViewModel(servers, metrics);
      this.changeDetectorRef.markForCheck();
    });
  }

  onCellClick(metric: Metric): void {
    this.selectedCell = metric;
  }

  closeModal(): void {
    this.selectedCell = null;
  }
}
