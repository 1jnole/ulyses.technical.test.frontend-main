import { BASE_INSTANCE_TYPES, INSTANCE_PRICES } from '@dashboard/models/scaling-policy.constants';
import type { BaseInstanceType } from '@dashboard/models/scaling-policy.model';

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
