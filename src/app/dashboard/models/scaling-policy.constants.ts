export const SCALING_METRICS = ['CPU', 'RAM'] as const;

export const SCALING_OPERATORS = ['>', '<'] as const;

export const BASE_INSTANCE_TYPES = ['t3.medium', 'm5.large', 'c6g.xlarge'] as const;

export const INSTANCE_PRICES = {
  't3.medium': 50,
  'm5.large': 120,
  'c6g.xlarge': 200,
} satisfies Record<(typeof BASE_INSTANCE_TYPES)[number], number>;
