import { INSTANCE_PRICES, ScalingPolicy, ScalingRule } from '@dashboard/models/scaling-policy.model';

type InstanceOption = {
  id: ScalingPolicy['baseInstanceType'];
  name: ScalingPolicy['baseInstanceType'];
  price: number;
};

export const INSTANCE_OPTIONS = [
  { id: 't3.medium', name: 't3.medium', price: INSTANCE_PRICES['t3.medium'] },
  { id: 'm5.large', name: 'm5.large', price: INSTANCE_PRICES['m5.large'] },
  { id: 'c6g.xlarge', name: 'c6g.xlarge', price: INSTANCE_PRICES['c6g.xlarge'] },
] satisfies InstanceOption[];

export const METRIC_OPTIONS: ScalingRule['metric'][] = ['CPU', 'RAM'];
export const OPERATOR_OPTIONS: ScalingRule['operator'][] = ['>', '<'];

export const DEFAULT_SCALING_RULE = {
  metric: 'CPU',
  operator: '>',
  threshold: 80,
  adjustment: 1,
} satisfies ScalingRule;
