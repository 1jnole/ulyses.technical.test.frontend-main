import { ComponentFixture, TestBed } from '@angular/core/testing';
import { getByTestId } from '@testing-library/dom';

import { AutoScalingFormComponent } from '@dashboard/features/auto-scaling/auto-scaling-form.component';

describe('AutoScalingFormComponent', () => {
  let component: AutoScalingFormComponent;
  let fixture: ComponentFixture<AutoScalingFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AutoScalingFormComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AutoScalingFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('renders the current static auto-scaling form shell and cost summary', () => {
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.textContent).toContain('Create Auto-Scaling Policy');
    expect(compiled.textContent).toContain('Base Configuration');
    expect(compiled.textContent).toContain('Dynamic Scaling Rules');
    expect(compiled.textContent).toContain('No rules defined yet.');
    expect(compiled.textContent).toContain('Estimated Monthly Cost');
  });

  it('starts invalid until a policy name is provided, then enables submission', () => {
    const policyNameInput = getByTestId<HTMLInputElement>(host(), 'policy-name-input');
    const submitButton = () => getByTestId<HTMLButtonElement>(host(), 'create-policy-submit');

    expect(submitButton().disabled).toBeTrue();

    policyNameInput.value = 'Production Web Tier';
    policyNameInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(submitButton().disabled).toBeFalse();
  });

  it('keeps the current instance and capacity controls available', () => {
    const instanceSelect = getByTestId<HTMLSelectElement>(host(), 'instance-type-select');

    expect(instanceSelect.options.length).toBeGreaterThan(0);
    expect(getByTestId(host(), 'min-instances-input')).not.toBeNull();
    expect(getByTestId(host(), 'max-instances-input')).not.toBeNull();
  });

  function host(): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }
});
