import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { INSTANCE_PRICES } from '@dashboard/models/scaling-policy.model';
import type { BaseInstanceType, ScalingPolicy, ScalingRule } from '@dashboard/models/scaling-policy.model';
import { INSTANCE_SELECT_OPTIONS, METRIC_OPTIONS, OPERATOR_OPTIONS } from '@dashboard/features/auto-scaling/auto-scaling-form.constants';
import type { ScalingPolicyForm, ScalingRuleForm } from '@dashboard/features/auto-scaling/auto-scaling-form.types';

@Component({
  selector: 'app-auto-scaling-form',
  imports: [ReactiveFormsModule],
  templateUrl: './auto-scaling-form.component.html',
  styleUrl: './auto-scaling-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AutoScalingFormComponent {
  protected readonly instanceOptions = INSTANCE_SELECT_OPTIONS;
  protected readonly metricOptions = METRIC_OPTIONS;
  protected readonly operatorOptions = OPERATOR_OPTIONS;

  protected readonly policyForm = this.createPolicyForm();
  protected readonly rules = this.policyForm.controls.rules;

  private readonly selectedInstanceType = toSignal(this.policyForm.controls.baseInstanceType.valueChanges, {
    initialValue: this.policyForm.controls.baseInstanceType.value,
  });

  private readonly baseNodes = toSignal(this.policyForm.controls.baseNodes.valueChanges, {
    initialValue: this.policyForm.controls.baseNodes.value,
  });

  protected readonly baseNodeCount = computed(() => this.baseNodes());
  protected readonly instanceMonthlyPrice = computed(() => INSTANCE_PRICES[this.selectedInstanceType()]);

  protected readonly estimatedMonthlyCost = computed(() => this.instanceMonthlyPrice() * this.baseNodeCount());

  protected addRule(): void {
    this.rules.push(this.createRuleForm());
  }

  protected removeRule(index: number): void {
    this.rules.removeAt(index);
  }

  protected onSubmit(): void {
    if (this.policyForm.valid) {
      const policy = this.createPolicyFromForm();
      console.log('Policy Created:', policy);
      alert('Policy saved successfully (check console)');
    }
  }

  private createPolicyForm(): ScalingPolicyForm {
    return new FormGroup({
      policyName: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
      baseInstanceType: new FormControl<BaseInstanceType>('t3.medium', {
        nonNullable: true,
        validators: [Validators.required],
      }),
      baseNodes: new FormControl(1, {
        nonNullable: true,
        validators: [Validators.required, Validators.min(1)],
      }),
      rules: new FormArray<ScalingRuleForm>([]),
    });
  }

  private createRuleForm(rule?: ScalingRule): ScalingRuleForm {
    return new FormGroup({
      metric: new FormControl<ScalingRule['metric'] | null>(rule?.metric ?? null, {
        validators: [Validators.required],
      }),
      operator: new FormControl<ScalingRule['operator'] | null>(rule?.operator ?? null, {
        validators: [Validators.required],
      }),
      threshold: new FormControl<number | null>(rule?.threshold ?? null, {
        validators: [Validators.required, Validators.min(0), Validators.max(100)],
      }),
      adjustment: new FormControl<number | null>(rule?.adjustment ?? null, {
        validators: [Validators.required],
      }),
    });
  }

  private createPolicyFromForm(): ScalingPolicy {
    const formValue = this.policyForm.getRawValue();

    return {
      policyName: formValue.policyName,
      baseInstanceType: formValue.baseInstanceType,
      baseNodes: formValue.baseNodes,
      rules: formValue.rules.map((rule) => this.createScalingRule(rule)),
    };
  }

  private createScalingRule(rule: {
    metric: ScalingRule['metric'] | null;
    operator: ScalingRule['operator'] | null;
    threshold: number | null;
    adjustment: number | null;
  }): ScalingRule {
    if (rule.metric === null || rule.operator === null || rule.threshold === null || rule.adjustment === null) {
      throw new Error('Cannot create a ScalingPolicy from an invalid rule.');
    }

    return {
      metric: rule.metric,
      operator: rule.operator,
      threshold: rule.threshold,
      adjustment: rule.adjustment,
    };
  }
}
