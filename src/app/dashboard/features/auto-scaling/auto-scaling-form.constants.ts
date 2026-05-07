import { BASE_INSTANCE_TYPES, INSTANCE_PRICES } from '@dashboard/models/scaling-policy.model';
import type { BaseInstanceType, ScalingRule } from '@dashboard/models/scaling-policy.model';

type InstanceOption = {
  id: BaseInstanceType;
  name: BaseInstanceType;
  price: number;
};

export const INSTANCE_OPTIONS = BASE_INSTANCE_TYPES.map((instanceType) => ({
  id: instanceType,
  name: instanceType,
  price: INSTANCE_PRICES[instanceType],
})) satisfies ReadonlyArray<InstanceOption>;

export const METRIC_OPTIONS = ['CPU', 'RAM'] satisfies ReadonlyArray<ScalingRule['metric']>;
export const OPERATOR_OPTIONS = ['>', '<'] satisfies ReadonlyArray<ScalingRule['operator']>;

export const DEFAULT_SCALING_RULE = {
  metric: 'CPU',
  operator: '>',
  threshold: 80,
  adjustment: 1,
} satisfies ScalingRule;
