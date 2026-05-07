import { ComponentFixture, TestBed } from '@angular/core/testing';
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

    expect(host().textContent ?? '').toContain('Infrastructure Heatmap');
    expect(host().textContent ?? '').toContain('api-01');
    expect(host().textContent ?? '').toContain('worker-01');
    expect(serverRows.length).toBe(2);
    expect(metricCells.length).toBeGreaterThanOrEqual(3);
  });

  it('opens metric detail modals for the current healthy, warning, and critical cells', () => {
    loadHeatmap();

    assertHeatmapCellDetail({ status: 'Healthy', cpu: '35%', ram: '44%' });
    assertHeatmapCellDetail({ status: 'Warning', cpu: '76%', ram: '61%' });
    assertHeatmapCellDetail({ status: 'Critical', cpu: '93%', ram: '88%' });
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

  function assertHeatmapCellDetail(expected: { status: Metric['status']; cpu: string; ram: string }): void {
    openHeatmapCellWithStatus(expected.status);

    expect(host().textContent ?? '').toContain(expected.status);
    expect(host().textContent ?? '').toContain(expected.cpu);
    expect(host().textContent ?? '').toContain(expected.ram);

    closeDetailModal();

    expect(host().textContent ?? '').not.toContain('Server Detail');
  }

  function openHeatmapCellWithStatus(status: Metric['status']): void {
    const cells = queryAllByTestId<HTMLTableCellElement>(host(), 'heatmap-cell');

    for (const cell of cells) {
      cell.click();
      fixture.detectChanges();

      if ((host().textContent ?? '').includes(status)) {
        expect(host().textContent ?? '').toContain('Server Detail');
        return;
      }

      closeDetailModal();
    }

    throw new Error(`Expected a heatmap cell to open a "${status}" detail`);
  }

  function closeDetailModal(): void {
    const closeButton = Array.from(host().querySelectorAll('button'))
      .find(button => button.textContent?.trim() === 'Close') as HTMLButtonElement | undefined;

    closeButton?.click();
    fixture.detectChanges();
  }
});
