import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, TestRequest, provideHttpClientTesting } from '@angular/common/http/testing';
import { lastValueFrom } from 'rxjs';

import { Metric } from '@dashboard/models/metric.model';
import { Server } from '@dashboard/models/server.model';
import { ServerMetricsService } from '@dashboard/features/server-metrics/data-access/server-metrics.service';

describe('ServerMetricsService', () => {
  let service: ServerMetricsService;
  let http: HttpTestingController;

  const webServer: Server = {
    id: 'web-prod-01',
    hostname: 'web-prod-01',
    region: 'eu-west-1',
    type: 'm5.large'
  };

  const workerServer: Server = {
    id: 'worker-prod-01',
    hostname: 'worker-prod-01',
    region: 'us-east-1',
    type: 't3.medium'
  };

  const servers: Server[] = [
    webServer,
    workerServer
  ];

  const webServerMetrics: Metric[] = [
    {
      id: 'metric-web-warning',
      serverId: webServer.id,
      timestamp: '2026-01-01T00:00:00.000Z',
      cpuUsage: 72,
      ramUsage: 64,
      status: 'Warning'
    }
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ServerMetricsService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(ServerMetricsService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('loads server options from the dashboard API', async () => {
    const result = lastValueFrom(service.servers$);

    flushServersRequest(servers);

    await expectAsync(result).toBeResolvedTo(servers);
  });

  it('shares an active metrics request and caches the resolved metrics', async () => {
    const firstResult = lastValueFrom(service.getMetricsByServerId(webServer.id));
    const secondResult = lastValueFrom(service.getMetricsByServerId(webServer.id));

    flushMetricsRequest(webServer.id, webServerMetrics);

    await expectAsync(firstResult).toBeResolvedTo(webServerMetrics);
    await expectAsync(secondResult).toBeResolvedTo(webServerMetrics);

    const cachedResult = lastValueFrom(service.getMetricsByServerId(webServer.id));
    expectNoMetricsRequest(webServer.id);

    await expectAsync(cachedResult).toBeResolvedTo(webServerMetrics);
  });

  it('does not cache failed metrics requests so a later call can retry', async () => {
    const failedResult = lastValueFrom(service.getMetricsByServerId(webServer.id));

    failMetricsRequest(webServer.id);

    await expectAsync(failedResult).toBeRejected();

    const retryResult = lastValueFrom(service.getMetricsByServerId(webServer.id));

    flushMetricsRequest(webServer.id, webServerMetrics);

    await expectAsync(retryResult).toBeResolvedTo(webServerMetrics);
  });

  it('clears a cancelled metrics request so returning to the server starts fresh', async () => {
    const subscription = service.getMetricsByServerId(webServer.id).subscribe();
    const pendingRequest = expectMetricsRequest(webServer.id);

    subscription.unsubscribe();

    expect(pendingRequest.cancelled).toBeTrue();

    const retryResult = lastValueFrom(service.getMetricsByServerId(webServer.id));

    flushMetricsRequest(webServer.id, webServerMetrics);

    await expectAsync(retryResult).toBeResolvedTo(webServerMetrics);
  });

  function flushServersRequest(loadedServers: readonly Server[]): void {
    const request = http.expectOne('http://localhost:3000/servers');
    expect(request.request.method).toBe('GET');
    request.flush(loadedServers);
  }

  function flushMetricsRequest(serverId: string, metrics: readonly Metric[]): void {
    const request = expectMetricsRequest(serverId);
    request.flush(metrics);
  }

  function failMetricsRequest(serverId: string): void {
    const request = expectMetricsRequest(serverId);
    request.flush('fail', { status: 500, statusText: 'Server Error' });
  }

  function expectMetricsRequest(serverId: string): TestRequest {
    const request = http.expectOne(metricsUrl(serverId));
    expect(request.request.method).toBe('GET');

    return request;
  }

  function expectNoMetricsRequest(serverId: string): void {
    http.expectNone(metricsUrl(serverId));
  }

  function metricsUrl(serverId: string): string {
    return `http://localhost:3000/metrics?serverId=${serverId}`;
  }
});
