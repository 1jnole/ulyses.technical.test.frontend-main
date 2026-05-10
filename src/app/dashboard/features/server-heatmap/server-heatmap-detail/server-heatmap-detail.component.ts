import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

import type { Metric } from '@dashboard/models/metric.model';

const statusClassesByStatus = {
  ['Healthy']: 'font-semibold text-emerald-600',
  ['Warning']: 'font-semibold text-amber-600',
  ['Critical']: 'font-semibold text-rose-600',
} satisfies Record<Metric['status'], string>;

@Component({
  selector: 'app-server-heatmap-detail',
  imports: [DatePipe],
  templateUrl: './server-heatmap-detail.component.html',
  styleUrl: './server-heatmap-detail.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ServerHeatmapDetailComponent {
  readonly metric = input.required<Metric>();
  readonly closed = output<void>();

  protected readonly statusClasses = computed(() => statusClassesByStatus[this.metric().status]);

  protected close(): void {
    this.closed.emit();
  }
}
