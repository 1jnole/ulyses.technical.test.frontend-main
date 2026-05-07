import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { DashboardApiService } from '@dashboard/data-access/dashboard-api.service';
import { Metric } from '@dashboard/models/metric.model';
import { Server } from '@dashboard/models/server.model';

describe('DashboardApiService', () => {
  let service: DashboardApiService;
  let http: HttpTestingController;

  const servers: readonly Server[] = [
    { id: 'server-a', hostname: 'api-01', region: 'eu-west-1', type: 'm5.large' },
    { id: 'server-b', hostname: 'worker-01', region: 'us-east-1', type: 't3.medium' }
  ];

  const metrics: readonly Metric[] = [
    {
      id: 'metric-a',
      serverId: 'server-a',
      timestamp: '2026-01-01T00:00:00.000Z',
      cpuUsage: 72,
      ramUsage: 64,
      status: 'Warning'
    }
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(DashboardApiService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('loads server options from the dashboard API', async () => {
    const result = firstValueFrom(service.getServers());

    const request = http.expectOne('http://localhost:3000/servers');
    expect(request.request.method).toBe('GET');
    request.flush(servers);

    await expectAsync(result).toBeResolvedTo(servers);
  });

  it('loads metrics for a selected server from the dashboard API', async () => {
    const result = firstValueFrom(service.getMetricsByServerId('server-a'));

    const request = http.expectOne('http://localhost:3000/metrics?serverId=server-a');
    expect(request.request.method).toBe('GET');
    request.flush(metrics);

    await expectAsync(result).toBeResolvedTo(metrics);
  });
});
