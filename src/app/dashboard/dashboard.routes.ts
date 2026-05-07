import { Routes } from '@angular/router';

import { ShellLayoutComponent } from '@dashboard/layout/shell-layout/shell-layout.component';

export const dashboardRoutes: Routes = [
  {
    path: '',
    component: ShellLayoutComponent,
    children: [
      { path: '', redirectTo: 'heatmap', pathMatch: 'full' },
      {
        path: 'heatmap',
        loadComponent: () =>
          import('@dashboard/features/server-heatmap/server-heatmap.component').then(
            m => m.ServerHeatmapComponent
          )
      },
      {
        path: 'auto-scaling',
        loadComponent: () =>
          import('@dashboard/features/auto-scaling/auto-scaling-form.component').then(
            m => m.AutoScalingFormComponent
          )
      },
      {
        path: 'server-metrics',
        loadComponent: () =>
          import('@dashboard/features/server-metrics/server-metrics.component').then(
            m => m.ServerMetricsComponent
          )
      }
    ]
  }
];
