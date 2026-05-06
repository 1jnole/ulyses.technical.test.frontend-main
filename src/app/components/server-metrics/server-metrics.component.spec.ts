import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { Metric } from '../../models/metric.model';
import { Server } from '../../models/server.model';
import { getByTestId, queryByTestId, textOf } from '../../testing/dom-test-helpers';
import { ServerMetricsComponent } from './server-metrics.component';

describe('ServerMetricsComponent', () => {
  let component: ServerMetricsComponent;
  let fixture: ComponentFixture<ServerMetricsComponent>;
  let http: HttpTestingController;

  const servers: Server[] = [
    { id: 'server-a', hostname: 'api-01', region: 'eu-west-1', type: 'm5.large' },
    { id: 'server-b', hostname: 'worker-01', region: 'us-east-1', type: 't3.medium' }
  ];

  const metrics: Metric[] = [
    {
      id: 'metric-a',
      serverId: 'server-a',
      timestamp: '2026-01-01T00:00:00.000Z',
      cpuUsage: 72,
      ramUsage: 64,
      status: 'Warning'
    }
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ServerMetricsComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ServerMetricsComponent);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('loads server options and renders the initial empty state', () => {
    loadServers();

    const serverSelect = getByTestId<HTMLSelectElement>(host(), 'server-select');
    const options = Array.from(serverSelect.options).map(option => option.textContent?.trim());

    expect(options).toEqual([
      'Select a server...',
      'api-01 (eu-west-1)',
      'worker-01 (us-east-1)'
    ]);
    expect(textOf(getByTestId(host(), 'metrics-empty-state')))
      .toContain('No data to display. Please select a server above.');
  });

  it('shows loading while fetching metrics and then renders the selected server metrics', () => {
    loadServers();

    const select = getByTestId<HTMLSelectElement>(host(), 'server-select');

    select.value = 'server-a';
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(textOf(getByTestId(host(), 'metrics-loading')))
      .toContain('Fetching metrics from UlysesSuite API...');

    const metricsRequest = http.expectOne('http://localhost:3000/metrics?serverId=server-a');
    expect(metricsRequest.request.method).toBe('GET');
    metricsRequest.flush(metrics);
    fixture.detectChanges();

    const metricRow = getByTestId(host(), 'metric-row');

    expect(queryByTestId(host(), 'metrics-loading')).toBeNull();
    expect(textOf(getByTestId(host(), 'metrics-summary'))).toContain('Average CPU');
    expect(textOf(metricRow)).toContain('72%');
    expect(textOf(metricRow)).toContain('64%');
    expect(textOf(metricRow)).toContain('Warning');
  });

  function loadServers(): void {
    fixture.detectChanges();

    const serversRequest = http.expectOne('http://localhost:3000/servers');
    expect(serversRequest.request.method).toBe('GET');
    serversRequest.flush(servers);

    fixture.detectChanges();
  }

  function host(): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }
});
