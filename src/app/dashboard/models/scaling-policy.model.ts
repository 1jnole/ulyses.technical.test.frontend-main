export interface ScalingRule {
  metric: 'CPU' | 'RAM';
  operator: '>' | '<';
  threshold: number;
  adjustment: number;
}

export const BASE_INSTANCE_TYPES = ['t3.medium', 'm5.large', 'c6g.xlarge'] as const;

export type BaseInstanceType = (typeof BASE_INSTANCE_TYPES)[number];

export interface ScalingPolicy {
  policyName: string;
  baseInstanceType: BaseInstanceType;
  baseNodes: number;
  rules: ScalingRule[];
}

export const INSTANCE_PRICES = {
  't3.medium': 50,
  'm5.large': 120,
  'c6g.xlarge': 200,
} satisfies Record<BaseInstanceType, number>;
