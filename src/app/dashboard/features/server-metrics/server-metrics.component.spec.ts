import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, TestRequest, provideHttpClientTesting } from '@angular/common/http/testing';
import { getByTestId, queryByTestId } from '@testing-library/dom';

import { Metric } from '@dashboard/models/metric.model';
import { Server } from '@dashboard/models/server.model';
import { ServerMetricsComponent } from '@dashboard/features/server-metrics/server-metrics.component';

describe('ServerMetricsComponent', () => {
  let fixture: ComponentFixture<ServerMetricsComponent>;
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

  const workerServerMetrics: Metric[] = [
    {
      id: 'metric-worker-healthy',
      serverId: workerServer.id,
      timestamp: '2026-01-01T00:00:00.000Z',
      cpuUsage: 41,
      ramUsage: 55,
      status: 'Healthy'
    }
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ServerMetricsComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ServerMetricsComponent);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  describe('server list', () => {
    it('shows a loader while server options are pending', () => {
      fixture.detectChanges();

      expect(queryByTestId(host(), 'server-select')).toBeNull();
      expectTestIdTextToContain('server-list-loading', 'Loading servers...');

      const serversRequest = expectServersRequest();
      serversRequest.flush(servers);
      fixture.detectChanges();

      expect(queryByTestId(host(), 'server-list-loading')).toBeNull();
      expect(getByTestId<HTMLSelectElement>(host(), 'server-select').disabled).toBeFalse();
    });

    it('loads server options and renders the idle metrics state', () => {
      loadServers();

      const serverSelect = getByTestId<HTMLSelectElement>(host(), 'server-select');
      const options = Array.from(serverSelect.options).map(option => option.textContent?.trim());

      expect(options).toEqual([
        'Select a server...',
        'web-prod-01 (eu-west-1)',
        'worker-prod-01 (us-east-1)'
      ]);
      expectTestIdTextToContain('metrics-empty-state', 'No data to display. Please select a server above.');
      expectNoMetricsRequest(webServer.id);
    });

    it('disables server selection when server options cannot load', () => {
      fixture.detectChanges();

      const serversRequest = expectServersRequest();
      serversRequest.flush('fail', { status: 500, statusText: 'Server Error' });
      fixture.detectChanges();

      const serverSelect = getByTestId<HTMLSelectElement>(host(), 'server-select');

      expect(serverSelect.disabled).toBeTrue();
      expectTestIdTextToContain('server-list-error', 'Unable to load the server list.');
    });
  });

  describe('metrics states', () => {
    it('shows loading while selected server metrics are pending', () => {
      loadServers();

      selectServer(webServer.id);

      expectTestIdTextToContain('metrics-loading', 'Fetching metrics from UlysesSuite API...');

      flushMetricsRequest(webServer.id, webServerMetrics);

      expect(queryByTestId(host(), 'metrics-loading')).toBeNull();
      expectTestIdTextToContain('metrics-summary', 'Average CPU', 'Average RAM');
      expectMetricRowToContain('72%', '64%', 'Warning');
    });

    it('renders the empty metrics state for a selected server with no metrics', () => {
      loadServers();

      selectServer(workerServer.id);

      flushMetricsRequest(workerServer.id, []);

      expectTestIdTextToContain('metrics-empty-state', 'No metrics available for the selected server.');
      expect(queryByTestId(host(), 'metric-row')).toBeNull();
    });

    it('recovers from a metrics error when another server is selected', () => {
      loadServers();

      selectServer(webServer.id);

      failMetricsRequest(webServer.id);

      expectTestIdTextToContain('metrics-error', 'Unable to load metrics for the selected server.');

      selectServer(workerServer.id);

      flushMetricsRequest(workerServer.id, workerServerMetrics);

      expect(queryByTestId(host(), 'metrics-error')).toBeNull();
      expectMetricRowToContain('41%', 'Healthy');
    });
  });

  describe('cache and cancellation', () => {
    it('does not show retry UI or retry automatically after a metrics error', () => {
      loadServers();

      selectServer(webServer.id);

      failMetricsRequest(webServer.id);

      expect(queryByTestId(host(), 'metrics-retry')).toBeNull();
      expectNoMetricsRequest(webServer.id);
    });

    it('uses cached metrics without loading or making a second request', () => {
      loadServers();

      selectServer(webServer.id);

      flushMetricsRequest(webServer.id, webServerMetrics);

      expectMetricRowToContain('72%');

      selectServer(workerServer.id);

      flushMetricsRequest(workerServer.id, workerServerMetrics);

      selectServer(webServer.id);

      expectNoMetricsRequest(webServer.id);
      expect(queryByTestId(host(), 'metrics-loading')).toBeNull();
      expectMetricRowToContain('72%', 'Warning');
    });

    it('requests again when returning to a server whose pending request was cancelled', () => {
      loadServers();

      selectServer(webServer.id);
      const obsoleteRequest = expectMetricsRequest(webServer.id);

      selectServer(workerServer.id);
      expect(obsoleteRequest.cancelled).toBeTrue();

      flushMetricsRequest(workerServer.id, workerServerMetrics);

      expectMetricRowToContain('41%');

      selectServer(webServer.id);

      expectTestIdTextToContain('metrics-loading', 'Fetching metrics from UlysesSuite API...');

      flushMetricsRequest(webServer.id, webServerMetrics);

      expect(queryByTestId(host(), 'metrics-loading')).toBeNull();
      expectMetricRowToContain('72%');
    });

    it('does not request metrics again when the same server is selected twice', () => {
      loadServers();

      selectServer(webServer.id);

      flushMetricsRequest(webServer.id, webServerMetrics);

      selectServer(webServer.id);

      expectNoMetricsRequest(webServer.id);
      expectMetricRowToContain('72%');
    });

    it('cancels the obsolete metrics request when a later server is selected', () => {
      loadServers();

      selectServer(webServer.id);
      const obsoleteRequest = expectMetricsRequest(webServer.id);

      selectServer(workerServer.id);
      expect(obsoleteRequest.cancelled).toBeTrue();

      flushMetricsRequest(workerServer.id, workerServerMetrics);

      expectMetricRowToContain('41%', 'Healthy');
    });
  });

  function loadServers(): void {
    fixture.detectChanges();

    const serversRequest = expectServersRequest();
    serversRequest.flush(servers);

    fixture.detectChanges();
  }

  function expectServersRequest(): TestRequest {
    const request = http.expectOne('http://localhost:3000/servers');
    expect(request.request.method).toBe('GET');

    return request;
  }

  function expectMetricsRequest(serverId: string): TestRequest {
    const request = http.expectOne(metricsUrl(serverId));
    expect(request.request.method).toBe('GET');

    return request;
  }

  function flushMetricsRequest(serverId: string, metrics: readonly Metric[]): void {
    const request = expectMetricsRequest(serverId);
    request.flush(metrics);
    fixture.detectChanges();
  }

  function failMetricsRequest(serverId: string): void {
    const request = expectMetricsRequest(serverId);
    request.flush('fail', { status: 500, statusText: 'Server Error' });
    fixture.detectChanges();
  }

  function expectNoMetricsRequest(serverId: string): void {
    http.expectNone(metricsUrl(serverId));
  }

  function metricsUrl(serverId: string): string {
    return `http://localhost:3000/metrics?serverId=${serverId}`;
  }

  function selectServer(serverId: string): void {
    const select = getByTestId<HTMLSelectElement>(host(), 'server-select');

    select.value = serverId;
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();
  }

  function expectMetricRowToContain(...expectedValues: string[]): void {
    expectTestIdTextToContain('metric-row', ...expectedValues);
  }

  function expectTestIdTextToContain(testId: string, ...expectedValues: string[]): void {
    const text = getByTestId(host(), testId).textContent ?? '';

    for (const expectedValue of expectedValues) {
      expect(text).toContain(expectedValue);
    }
  }

  function host(): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }
});
