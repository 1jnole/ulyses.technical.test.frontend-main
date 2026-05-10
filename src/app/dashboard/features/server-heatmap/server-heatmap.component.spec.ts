import { ComponentFixture, TestBed, fakeAsync, flush, tick } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { queryAllByTestId } from '@testing-library/dom';

import { Metric } from '@dashboard/models/metric.model';
import { Server } from '@dashboard/models/server.model';
import { ServerHeatmapComponent } from '@dashboard/features/server-heatmap/server-heatmap.component';

describe('ServerHeatmapComponent', () => {
  let component: ServerHeatmapComponent;
  let fixture: ComponentFixture<ServerHeatmapComponent>;
  let http: HttpTestingController;

  const servers: Server[] = [
    { id: 'server-a', hostname: 'api-01', region: 'eu-west-1', type: 'm5.large' },
    { id: 'server-b', hostname: 'worker-01', region: 'us-east-1', type: 't3.medium' },
  ];

  const metrics: Metric[] = [
    {
      id: 'metric-warning',
      serverId: 'server-a',
      timestamp: '2026-01-02T00:00:00.000Z',
      cpuUsage: 76,
      ramUsage: 61,
      status: 'Warning',
    },
    {
      id: 'metric-healthy',
      serverId: 'server-a',
      timestamp: '2026-01-01T00:00:00.000Z',
      cpuUsage: 35,
      ramUsage: 44,
      status: 'Healthy',
    },
    {
      id: 'metric-critical',
      serverId: 'server-b',
      timestamp: '2026-01-01T00:00:00.000Z',
      cpuUsage: 93,
      ramUsage: 88,
      status: 'Critical',
    },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ServerHeatmapComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(ServerHeatmapComponent);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    document.body.appendChild(fixture.nativeElement);
  });

  afterEach(() => {
    http.verify();
    fixture.nativeElement.remove();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('loads servers and metrics, then renders the current heatmap grid', fakeAsync(() => {
    loadHeatmap();

    const serverRows = queryAllByTestId(host(), 'heatmap-server-row');
    const metricCells = queryAllByTestId(host(), 'heatmap-cell');

    expect(host().textContent ?? '').toContain('Infrastructure Heatmap');
    expect(host().textContent ?? '').toContain('api-01');
    expect(host().textContent ?? '').toContain('worker-01');
    expect(serverRows.length).toBe(2);
    expect(metricCells.length).toBeGreaterThanOrEqual(3);
  }));

  it('shows a loading state while heatmap data is pending', fakeAsync(() => {
    fixture.detectChanges();

    expect(host().querySelector('[aria-label="Loading heatmap"]')).toBeInstanceOf(HTMLElement);
    expect(host().querySelector('[aria-label="Loading heatmap"]')?.textContent ?? '').toContain('Loading heatmap...');
    expect(queryAllByTestId(host(), 'heatmap-server-row').length).toBe(0);

    flushHeatmapRequests();
    fixture.detectChanges();
    flush();

    expect(host().querySelector('[aria-label="Loading heatmap"]')).toBeNull();
  }));

  it('shows an error state when heatmap data cannot be loaded', fakeAsync(() => {
    fixture.detectChanges();

    const serversRequest = http.expectOne('http://localhost:3000/servers');
    const metricsRequest = http.expectOne('http://localhost:3000/metrics');
    metricsRequest.flush(metrics);
    serversRequest.flush('Failed to load servers', { status: 500, statusText: 'Server Error' });
    fixture.detectChanges();
    flush();
    fixture.detectChanges();

    expect(host().querySelector('[aria-label="Heatmap load error"]')).toBeInstanceOf(HTMLElement);
    expect(queryAllByTestId(host(), 'heatmap-server-row').length).toBe(0);
  }));

  it('shows an empty state when heatmap data has no rows to render', fakeAsync(() => {
    loadHeatmap([], []);

    expect(host().querySelector('[aria-label="No heatmap data"]')).toBeInstanceOf(HTMLElement);
    expect(host().querySelector('[data-testid="heatmap-grid"]')).toBeNull();
  }));

  it('renders date columns from metric history instead of a fixed day range', fakeAsync(() => {
    loadHeatmap();

    const dateColumns = queryAllByTestId<HTMLTableCellElement>(host(), 'heatmap-date-column');

    expect(dateColumns.map((column) => column.textContent?.trim())).toEqual(['Jan 1', 'Jan 2']);
    expect(host().textContent ?? '').not.toContain('Day 30');
  }));

  it('renders the heatmap with table rows and cells', fakeAsync(() => {
    loadHeatmap();

    expect(host().querySelector('[data-testid="heatmap-grid"]')).toBeInstanceOf(HTMLTableElement);
    expect(queryAllByTestId(host(), 'heatmap-server-row')[0]).toBeInstanceOf(HTMLTableRowElement);
    expect(queryAllByTestId(host(), 'heatmap-cell')[0]).toBeInstanceOf(HTMLTableCellElement);
  }));

  it('renders missing server and date combinations as neutral cells that do not open detail', fakeAsync(() => {
    loadHeatmap();

    const emptyCells = queryAllByTestId<HTMLTableCellElement>(host(), 'heatmap-empty-cell');
    expect(emptyCells.length).toBe(1);

    emptyCells[0].click();
    fixture.detectChanges();

    expect(host().textContent ?? '').not.toContain('Server Detail');
  }));

  it('limits rendered server rows for large heatmap datasets', fakeAsync(() => {
    const largeServers = Array.from(
      { length: 80 },
      (_, index) =>
        ({
          id: `server-${index}`,
          hostname: `server-${index}`,
          region: 'eu-west-1',
          type: 'm5.large',
        }) satisfies Server,
    );
    const largeMetrics = largeServers.map(
      (server) =>
        ({
          id: `metric-${server.id}`,
          serverId: server.id,
          timestamp: '2026-01-01T00:00:00.000Z',
          cpuUsage: 35,
          ramUsage: 44,
          status: 'Healthy',
        }) satisfies Metric,
    );

    loadHeatmap(largeServers, largeMetrics);

    const serverRows = queryAllByTestId(host(), 'heatmap-server-row');

    expect(serverRows.length).toBeGreaterThan(0);
    expect(serverRows.length).toBeLessThan(largeServers.length);

    const virtualViewport = host().querySelector('[data-testid="heatmap-virtual-scroll"]');
    expect(virtualViewport).toBeInstanceOf(HTMLElement);

    if (!(virtualViewport instanceof HTMLElement)) {
      throw new Error('Expected heatmap virtual scroll viewport to be rendered');
    }

    virtualViewport.scrollTop = 2400;
    virtualViewport.dispatchEvent(new Event('scroll'));
    tick(50);
    flush();
    fixture.detectChanges();

    expect(host().textContent ?? '').toContain('server-70');
  }));

  it('keeps the server header outside the virtualized row viewport', fakeAsync(() => {
    loadHeatmap();

    const virtualViewport = host().querySelector('[data-testid="heatmap-virtual-scroll"]');
    const serverHeader = host().querySelector('[data-testid="heatmap-server-header"]');

    expect(virtualViewport).toBeInstanceOf(HTMLElement);
    expect(serverHeader).toBeInstanceOf(HTMLElement);
    expect(virtualViewport?.contains(serverHeader)).toBeFalse();
  }));

  it('opens a metric detail modal for a rendered metric cell', fakeAsync(() => {
    loadHeatmap();

    const firstMetricCell = queryAllByTestId<HTMLTableCellElement>(host(), 'heatmap-cell')[0];
    firstMetricCell.click();
    fixture.detectChanges();

    expect(host().textContent ?? '').toContain('Server Detail');
    expect(host().textContent ?? '').toContain('Healthy');
    expect(host().textContent ?? '').toContain('35%');
    expect(host().textContent ?? '').toContain('44%');

    closeDetailModal();

    expect(host().textContent ?? '').not.toContain('Server Detail');
  }));

  function loadHeatmap(nextServers: readonly Server[] = servers, nextMetrics: readonly Metric[] = metrics): void {
    fixture.detectChanges();
    flushHeatmapRequests(nextServers, nextMetrics);
    fixture.detectChanges();
    flush();
    fixture.detectChanges();
  }

  function flushHeatmapRequests(nextServers: readonly Server[] = servers, nextMetrics: readonly Metric[] = metrics): void {
    const serversRequest = http.expectOne('http://localhost:3000/servers');
    expect(serversRequest.request.method).toBe('GET');
    serversRequest.flush(nextServers);

    const metricsRequest = http.expectOne('http://localhost:3000/metrics');
    expect(metricsRequest.request.method).toBe('GET');
    metricsRequest.flush(nextMetrics);
  }

  function host(): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  function closeDetailModal(): void {
    const closeButton = Array.from(host().querySelectorAll('button')).find((button) => button.textContent?.trim() === 'Close') as
      | HTMLButtonElement
      | undefined;

    closeButton?.click();
    fixture.detectChanges();
  }
});
