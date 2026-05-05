import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { ServerHeatmapService } from './server-heatmap.service';

describe('ServerHeatmapService', () => {
  let service: ServerHeatmapService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ServerHeatmapService, provideHttpClient(), provideHttpClientTesting()]
    });

    service = TestBed.inject(ServerHeatmapService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('loads servers and metrics together and maps them into the heatmap view model', () => {
    let rowCount = 0;
    let columnCount = 0;
    let metricId: string | undefined;

    service.loadHeatmap().subscribe(viewModel => {
      rowCount = viewModel.rows.length;
      columnCount = viewModel.columns.length;
      metricId = viewModel.metricIndex.get('server-a')?.get('2026-01-01')?.id;
    });

    httpMock.expectOne('http://localhost:3000/servers').flush([
      { id: 'server-a', hostname: 'server-a', region: 'eu-central-1', type: 'm5.large' }
    ]);
    httpMock.expectOne('http://localhost:3000/metrics').flush([
      {
        id: 'metric-a',
        serverId: 'server-a',
        timestamp: '2026-01-01T00:00:00.000Z',
        cpuUsage: 50,
        ramUsage: 40,
        status: 'Healthy'
      }
    ]);

    expect(rowCount).toBe(1);
    expect(columnCount).toBe(1);
    expect(metricId).toBe('metric-a');
  });
});
