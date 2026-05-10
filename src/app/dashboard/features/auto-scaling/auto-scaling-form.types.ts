import type { FormArray, FormControl, FormGroup } from '@angular/forms';

import type { BaseInstanceType, ScalingRule } from '@dashboard/models/scaling-policy.model';

export type ScalingRuleForm = FormGroup<{
  metric: FormControl<ScalingRule['metric'] | null>;
  operator: FormControl<ScalingRule['operator'] | null>;
  threshold: FormControl<number | null>;
  adjustment: FormControl<number | null>;
}>;

export type ScalingPolicyForm = FormGroup<{
  policyName: FormControl<string>;
  baseInstanceType: FormControl<BaseInstanceType>;
  baseNodes: FormControl<number>;
  rules: FormArray<ScalingRuleForm>;
}>;
