import { BASE_INSTANCE_TYPES, SCALING_METRICS, SCALING_OPERATORS } from './scaling-policy.constants';

export type ScalingMetric = (typeof SCALING_METRICS)[number];

export type ScalingOperator = (typeof SCALING_OPERATORS)[number];

export type BaseInstanceType = (typeof BASE_INSTANCE_TYPES)[number];

export interface ScalingRule {
  metric: ScalingMetric;
  operator: ScalingOperator;
  threshold: number;
  adjustment: number;
}

export interface ScalingPolicy {
  policyName: string;
  baseInstanceType: BaseInstanceType;
  baseNodes: number;
  rules: ScalingRule[];
}
