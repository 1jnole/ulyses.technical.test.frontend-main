import { ComponentFixture, TestBed } from '@angular/core/testing';
import { getAllByTestId, getByTestId } from '@testing-library/dom';

import { AutoScalingFormComponent } from '@dashboard/features/auto-scaling/auto-scaling-form.component';
import { INSTANCE_PRICES } from '@dashboard/models/scaling-policy.model';
import type { BaseInstanceType } from '@dashboard/models/scaling-policy.model';

const EXPECTED_INSTANCE_TYPES: BaseInstanceType[] = ['t3.medium', 'm5.large', 'c6g.xlarge'];

describe('AutoScalingFormComponent', () => {
  let component: AutoScalingFormComponent;
  let fixture: ComponentFixture<AutoScalingFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AutoScalingFormComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AutoScalingFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('renders the auto-scaling form shell and cost summary', () => {
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.textContent).toContain('Create Auto-Scaling Policy');
    expect(compiled.textContent).toContain('Base Configuration');
    expect(compiled.textContent).toContain('Dynamic Scaling Rules');
    expect(compiled.textContent).toContain('No rules defined yet.');
    expect(compiled.textContent).toContain('Estimated Monthly Cost');
  });

  it('initializes a ScalingPolicy-shaped form', () => {
    expect(component.policyForm.controls.policyName).toBeTruthy();
    expect(component.policyForm.controls.baseInstanceType).toBeTruthy();
    expect(component.policyForm.controls.baseNodes).toBeTruthy();
    expect(component.policyForm.controls.rules).toBeTruthy();
    expect(component.policyForm.getRawValue()).toEqual({
      policyName: '',
      baseInstanceType: 't3.medium',
      baseNodes: 1,
      rules: [],
    });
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

  it('keeps the current instance and base capacity controls available', () => {
    const instanceSelect = getByTestId<HTMLSelectElement>(host(), 'instance-type-select');
    const instanceTypeValues = Array.from(instanceSelect.options).map((option) => option.value);

    expect(instanceTypeValues).toEqual(EXPECTED_INSTANCE_TYPES);
    expect(getByTestId(host(), 'base-nodes-input')).not.toBeNull();
  });

  it('adds and removes dynamic scaling rules through the FormArray', () => {
    getByTestId<HTMLButtonElement>(host(), 'add-rule-button').click();
    fixture.detectChanges();

    expect(getAllByTestId(host(), 'scaling-rule').length).toBe(1);
    expect(component.policyForm.getRawValue().rules).toEqual([{ metric: 'CPU', operator: '>', threshold: 80, adjustment: 1 }]);

    getByTestId<HTMLButtonElement>(host(), 'remove-rule-0').click();
    fixture.detectChanges();

    expect(component.policyForm.getRawValue().rules).toEqual([]);
    expect(host().textContent).toContain('No rules defined yet.');
  });

  it('keeps scaling rule thresholds within the metric percentage range', () => {
    component.addRule();

    const thresholdControl = component.rules.controls[0].controls.threshold;

    thresholdControl.setValue(-1);
    expect(thresholdControl.valid).toBeFalse();

    thresholdControl.setValue(101);
    expect(thresholdControl.valid).toBeFalse();

    thresholdControl.setValue(100);
    expect(thresholdControl.valid).toBeTrue();
  });

  it('updates the estimated monthly cost when instance type or base nodes changes', () => {
    const instanceSelect = getByTestId<HTMLSelectElement>(host(), 'instance-type-select');
    const baseNodesInput = getByTestId<HTMLInputElement>(host(), 'base-nodes-input');
    const estimatedCost = () => getByTestId(host(), 'estimated-cost').textContent ?? '';

    expect(estimatedCost()).toContain(`$${INSTANCE_PRICES['t3.medium']}`);

    instanceSelect.value = 'm5.large';
    instanceSelect.dispatchEvent(new Event('change'));
    baseNodesInput.value = '3';
    baseNodesInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(estimatedCost()).toContain(`$${INSTANCE_PRICES['m5.large'] * 3}`);
  });

  it('keeps the original demo save feedback for valid policies', () => {
    spyOn(console, 'log');
    spyOn(window, 'alert');

    component.policyForm.controls.policyName.setValue('Production Web Tier');
    component.onSubmit();

    expect(console.log).toHaveBeenCalledWith('Policy Created:', {
      policyName: 'Production Web Tier',
      baseInstanceType: 't3.medium',
      baseNodes: 1,
      rules: [],
    });
    expect(window.alert).toHaveBeenCalledWith('Policy saved successfully (check console)');
  });

  function host(): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }
});
