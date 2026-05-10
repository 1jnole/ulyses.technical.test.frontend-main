import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { INSTANCE_PRICES } from '@dashboard/models/scaling-policy.model';
import type { BaseInstanceType, ScalingPolicy, ScalingRule } from '@dashboard/models/scaling-policy.model';
import {
  DEFAULT_SCALING_RULE,
  INSTANCE_OPTIONS,
  METRIC_OPTIONS,
  OPERATOR_OPTIONS,
} from '@dashboard/features/auto-scaling/auto-scaling-form.constants';
import type { ScalingPolicyForm, ScalingRuleForm } from '@dashboard/features/auto-scaling/auto-scaling-form.types';

@Component({
  selector: 'app-auto-scaling-form',
  imports: [ReactiveFormsModule],
  templateUrl: './auto-scaling-form.component.html',
  styleUrl: './auto-scaling-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AutoScalingFormComponent {
  instanceOptions = INSTANCE_OPTIONS;
  metricOptions = METRIC_OPTIONS;
  operatorOptions = OPERATOR_OPTIONS;

  policyForm = this.createPolicyForm();
  rules = this.policyForm.controls.rules;

  private selectedInstanceType = toSignal(this.policyForm.controls.baseInstanceType.valueChanges, {
    initialValue: this.policyForm.controls.baseInstanceType.value,
  });

  private baseNodes = toSignal(this.policyForm.controls.baseNodes.valueChanges, { initialValue: this.policyForm.controls.baseNodes.value });

  baseNodeCount = computed(() => this.baseNodes());
  instanceMonthlyPrice = computed(() => INSTANCE_PRICES[this.selectedInstanceType()]);

  estimatedMonthlyCost = computed(() => this.instanceMonthlyPrice() * this.baseNodeCount());

  addRule(): void {
    this.rules.push(this.createRuleForm());
  }

  removeRule(index: number): void {
    this.rules.removeAt(index);
  }

  onSubmit(): void {
    if (this.policyForm.valid) {
      const policy: ScalingPolicy = this.policyForm.getRawValue();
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

  private createRuleForm(rule: ScalingRule = DEFAULT_SCALING_RULE): ScalingRuleForm {
    return new FormGroup({
      metric: new FormControl(rule.metric, {
        nonNullable: true,
        validators: [Validators.required],
      }),
      operator: new FormControl(rule.operator, {
        nonNullable: true,
        validators: [Validators.required],
      }),
      threshold: new FormControl(rule.threshold, {
        nonNullable: true,
        validators: [Validators.required, Validators.min(0), Validators.max(100)],
      }),
      adjustment: new FormControl(rule.adjustment, {
        nonNullable: true,
        validators: [Validators.required],
      }),
    });
  }
}
