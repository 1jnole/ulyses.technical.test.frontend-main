import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { queryAllByTestId } from '@testing-library/dom';

import { ShellLayoutComponent } from '@dashboard/layout/shell-layout/shell-layout.component';

describe('ShellLayoutComponent', () => {
  let component: ShellLayoutComponent;
  let fixture: ComponentFixture<ShellLayoutComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShellLayoutComponent],
      providers: [provideRouter([])]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ShellLayoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('renders the dashboard navigation entries', () => {
    const navLinks = queryAllByTestId<HTMLAnchorElement>(host(), 'dashboard-nav-link');

    expect(host().textContent ?? '').toContain('UlysesSuite');
    expect(navLinks.map(link => link.textContent?.trim())).toEqual([
      'Heatmap Grid',
      'Auto-Scaling',
      'Server Metrics'
    ]);
  });

  function host(): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }
});
