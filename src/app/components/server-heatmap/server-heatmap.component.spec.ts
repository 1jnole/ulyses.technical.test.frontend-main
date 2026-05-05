import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { ServerHeatmapComponent } from './server-heatmap.component';

describe('ServerHeatmapComponent', () => {
  let component: ServerHeatmapComponent;
  let fixture: ComponentFixture<ServerHeatmapComponent>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ServerHeatmapComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ServerHeatmapComponent);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges();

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
    fixture.detectChanges();
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
