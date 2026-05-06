import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { Metric } from '../../models/metric.model';
import { Server } from '../../models/server.model';
import { queryAllByTestId, textOf } from '../../testing/dom-test-helpers';
import { ServerHeatmapComponent } from './server-heatmap.component';

describe('ServerHeatmapComponent', () => {
  let component: ServerHeatmapComponent;
  let fixture: ComponentFixture<ServerHeatmapComponent>;
  let http: HttpTestingController;

  const servers: Server[] = [
    { id: 'server-a', hostname: 'api-01', region: 'eu-west-1', type: 'm5.large' },
    { id: 'server-b', hostname: 'worker-01', region: 'us-east-1', type: 't3.medium' }
  ];

  const metrics: Metric[] = [
    {
      id: 'metric-warning',
      serverId: 'server-a',
      timestamp: '2026-01-02T00:00:00.000Z',
      cpuUsage: 76,
      ramUsage: 61,
      status: 'Warning'
    },
    {
      id: 'metric-healthy',
      serverId: 'server-a',
      timestamp: '2026-01-01T00:00:00.000Z',
      cpuUsage: 35,
      ramUsage: 44,
      status: 'Healthy'
    },
    {
      id: 'metric-critical',
      serverId: 'server-b',
      timestamp: '2026-01-01T00:00:00.000Z',
      cpuUsage: 93,
      ramUsage: 88,
      status: 'Critical'
    }
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ServerHeatmapComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ServerHeatmapComponent);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('loads servers and metrics, then renders the current heatmap grid', () => {
    loadHeatmap();

    const serverRows = queryAllByTestId(host(), 'heatmap-server-row');
    const metricCells = queryAllByTestId(host(), 'heatmap-cell');

    expect(textOf(host())).toContain('Infrastructure Heatmap');
    expect(textOf(host())).toContain('api-01');
    expect(textOf(host())).toContain('worker-01');
    expect(serverRows.length).toBe(2);
    expect(metricCells.length).toBe(3);
    expect(getHeatmapCellByStatus('Healthy')).not.toBeNull();
    expect(getHeatmapCellByStatus('Warning')).not.toBeNull();
    expect(getHeatmapCellByStatus('Critical')).not.toBeNull();
  });

  it('opens and closes the metric detail modal from a selected heatmap cell', () => {
    loadHeatmap();

    const warningCell = getHeatmapCellByStatus('Warning');

    expect(warningCell).not.toBeNull();
    expect(warningCell.getAttribute('aria-label')).toContain('api-01 Warning CPU 76% RAM 61%');
    warningCell.click();
    fixture.detectChanges();

    expect(textOf(host())).toContain('Server Detail');
    expect(textOf(host())).toContain('Warning');
    expect(textOf(host())).toContain('76%');
    expect(textOf(host())).toContain('61%');

    const closeButton = Array.from(host().querySelectorAll('button'))
      .find(button => button.textContent?.trim() === 'Close') as HTMLButtonElement | undefined;

    expect(closeButton).toBeDefined();
    closeButton?.click();
    fixture.detectChanges();

    expect(textOf(host())).not.toContain('Server Detail');
  });

  function loadHeatmap(): void {
    fixture.detectChanges();

    const serversRequest = http.expectOne('http://localhost:3000/servers');
    expect(serversRequest.request.method).toBe('GET');
    serversRequest.flush(servers);

    const metricsRequest = http.expectOne('http://localhost:3000/metrics');
    expect(metricsRequest.request.method).toBe('GET');
    metricsRequest.flush(metrics);

    fixture.detectChanges();
  }

  function host(): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  function getHeatmapCellByStatus(status: Metric['status']): HTMLTableCellElement {
    const cell = host().querySelector<HTMLTableCellElement>(`[data-testid="heatmap-cell"][data-status="${status}"]`);

    if (!cell) {
      throw new Error(`Expected heatmap cell with status "${status}"`);
    }

    return cell;
  }
});
