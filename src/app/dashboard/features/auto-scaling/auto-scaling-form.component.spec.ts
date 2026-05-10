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
    expect(getByTestId<HTMLInputElement>(host(), 'policy-name-input').value).toBe('');
    expect(getByTestId<HTMLSelectElement>(host(), 'instance-type-select').value).toBe('t3.medium');
    expect(getByTestId<HTMLInputElement>(host(), 'base-nodes-input').value).toBe('1');
    expect(host().textContent).toContain('No rules defined yet.');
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

  it('adds and removes blank dynamic scaling rules through the FormArray', () => {
    const policyNameInput = getByTestId<HTMLInputElement>(host(), 'policy-name-input');
    const submitButton = () => getByTestId<HTMLButtonElement>(host(), 'create-policy-submit');

    policyNameInput.value = 'Production Web Tier';
    policyNameInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(submitButton().disabled).toBeFalse();

    getByTestId<HTMLButtonElement>(host(), 'add-rule-button').click();
    fixture.detectChanges();

    expect(getAllByTestId(host(), 'scaling-rule').length).toBe(1);
    expect(getByTestId<HTMLSelectElement>(host(), 'rule-metric-select').selectedOptions[0].textContent?.trim()).toBe('Select metric...');
    expect(getByTestId<HTMLSelectElement>(host(), 'rule-operator-select').selectedOptions[0].textContent?.trim()).toBe(
      'Select operator...',
    );
    expect(getByTestId<HTMLInputElement>(host(), 'rule-threshold-input').value).toBe('');
    expect(getByTestId<HTMLInputElement>(host(), 'rule-adjustment-input').value).toBe('');
    expect(submitButton().disabled).toBeTrue();

    getByTestId<HTMLButtonElement>(host(), 'remove-rule-0').click();
    fixture.detectChanges();

    expect(host().querySelector('[data-testid="scaling-rule"]')).toBeNull();
    expect(host().textContent).toContain('No rules defined yet.');
  });

  it('keeps scaling rule thresholds within the metric percentage range', () => {
    const policyNameInput = getByTestId<HTMLInputElement>(host(), 'policy-name-input');
    const submitButton = () => getByTestId<HTMLButtonElement>(host(), 'create-policy-submit');

    policyNameInput.value = 'Production Web Tier';
    policyNameInput.dispatchEvent(new Event('input'));
    getByTestId<HTMLButtonElement>(host(), 'add-rule-button').click();
    fixture.detectChanges();

    const metricSelect = getByTestId<HTMLSelectElement>(host(), 'rule-metric-select');
    const operatorSelect = getByTestId<HTMLSelectElement>(host(), 'rule-operator-select');
    const thresholdInput = getByTestId<HTMLInputElement>(host(), 'rule-threshold-input');
    const adjustmentInput = getByTestId<HTMLInputElement>(host(), 'rule-adjustment-input');

    selectOptionByText(metricSelect, 'CPU');
    selectOptionByText(operatorSelect, '>');
    adjustmentInput.value = '1';
    adjustmentInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    thresholdInput.value = '-1';
    thresholdInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(submitButton().disabled).toBeTrue();

    thresholdInput.value = '101';
    thresholdInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(submitButton().disabled).toBeTrue();

    thresholdInput.value = '100';
    thresholdInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(submitButton().disabled).toBeFalse();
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

    const policyNameInput = getByTestId<HTMLInputElement>(host(), 'policy-name-input');

    policyNameInput.value = 'Production Web Tier';
    policyNameInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    getByTestId<HTMLButtonElement>(host(), 'create-policy-submit').click();

    expect(console.log).toHaveBeenCalledWith('Policy Created:', {
      policyName: 'Production Web Tier',
      baseInstanceType: 't3.medium',
      baseNodes: 1,
      rules: [],
    });
    expect(window.alert).toHaveBeenCalledWith('Policy saved successfully (check console)');
  });

  it('saves completed dynamic rules as ScalingPolicy rules', () => {
    spyOn(console, 'log');
    spyOn(window, 'alert');

    getByTestId<HTMLInputElement>(host(), 'policy-name-input').value = 'Production Web Tier';
    getByTestId<HTMLInputElement>(host(), 'policy-name-input').dispatchEvent(new Event('input'));
    getByTestId<HTMLButtonElement>(host(), 'add-rule-button').click();
    fixture.detectChanges();

    selectOptionByText(getByTestId<HTMLSelectElement>(host(), 'rule-metric-select'), 'RAM');
    selectOptionByText(getByTestId<HTMLSelectElement>(host(), 'rule-operator-select'), '<');
    getByTestId<HTMLInputElement>(host(), 'rule-threshold-input').value = '35';
    getByTestId<HTMLInputElement>(host(), 'rule-threshold-input').dispatchEvent(new Event('input'));
    getByTestId<HTMLInputElement>(host(), 'rule-adjustment-input').value = '-1';
    getByTestId<HTMLInputElement>(host(), 'rule-adjustment-input').dispatchEvent(new Event('input'));
    fixture.detectChanges();

    getByTestId<HTMLButtonElement>(host(), 'create-policy-submit').click();

    expect(console.log).toHaveBeenCalledWith('Policy Created:', {
      policyName: 'Production Web Tier',
      baseInstanceType: 't3.medium',
      baseNodes: 1,
      rules: [{ metric: 'RAM', operator: '<', threshold: 35, adjustment: -1 }],
    });
  });

  function host(): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  function selectOptionByText(select: HTMLSelectElement, text: string): void {
    const option = Array.from(select.options).find((selectOption) => selectOption.textContent?.trim() === text);

    if (option === undefined) {
      throw new Error(`Could not find select option: ${text}`);
    }

    select.value = option.value;
    select.dispatchEvent(new Event('change'));
  }
});
