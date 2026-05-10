import { BASE_INSTANCE_TYPES, INSTANCE_PRICES } from '@dashboard/models/scaling-policy.model';
import type { BaseInstanceType, ScalingRule } from '@dashboard/models/scaling-policy.model';

type InstanceSelectOption = {
  value: BaseInstanceType;
  label: BaseInstanceType;
  monthlyPrice: number;
};

export const INSTANCE_SELECT_OPTIONS = BASE_INSTANCE_TYPES.map((instanceType) => ({
  value: instanceType,
  label: instanceType,
  monthlyPrice: INSTANCE_PRICES[instanceType],
})) satisfies ReadonlyArray<InstanceSelectOption>;

export const METRIC_OPTIONS = ['CPU', 'RAM'] satisfies ReadonlyArray<ScalingRule['metric']>;
export const OPERATOR_OPTIONS = ['>', '<'] satisfies ReadonlyArray<ScalingRule['operator']>;
