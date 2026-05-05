import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, of } from 'rxjs';
import { Metric } from '../../models/metric.model';
import { buildHeatmapViewModel } from './server-heatmap.viewmodel';
import { ServerHeatmapService } from './server-heatmap.service';

const emptyHeatmapViewModel = buildHeatmapViewModel([], []);

@Component({
  selector: 'app-server-heatmap',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './server-heatmap.component.html',
  styleUrl: './server-heatmap.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ServerHeatmapComponent {
  private readonly heatmapService = inject(ServerHeatmapService);

  readonly selectedCell = signal<Metric | null>(null);
  readonly viewModel = toSignal(
    this.heatmapService.loadHeatmap().pipe(
      catchError(() => of(emptyHeatmapViewModel))
    ),
    { initialValue: emptyHeatmapViewModel }
  );

  onCellClick(metric: Metric): void {
    this.selectedCell.set(metric);
  }

  closeModal(): void {
    this.selectedCell.set(null);
  }
}
