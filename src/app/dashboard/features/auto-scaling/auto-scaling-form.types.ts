import type { FormArray, FormControl, FormGroup } from '@angular/forms';

import type { BaseInstanceType, ScalingMetric, ScalingOperator } from '@dashboard/models/scaling-policy.model';

export type ScalingRuleForm = FormGroup<{
  metric: FormControl<ScalingMetric | null>;
  operator: FormControl<ScalingOperator | null>;
  threshold: FormControl<number | null>;
  adjustment: FormControl<number | null>;
}>;

export type ScalingPolicyForm = FormGroup<{
  policyName: FormControl<string>;
  baseInstanceType: FormControl<BaseInstanceType>;
  baseNodes: FormControl<number>;
  rules: FormArray<ScalingRuleForm>;
}>;
