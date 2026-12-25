import { Offset } from '../types';
import { MOBILE_VIEWPORT_OFFSET, VIEWPORT_OFFSET } from './constants';

const SIDES = ['top', 'right', 'bottom', 'left'] as const;

/** CSS variables with the distance from the toaster to each side. */
export function getOffsetStyles(
  offset: Offset | null | undefined,
  mobileOffset: Offset | null | undefined
): Record<string, string> {
  return {
    ...toVariables('--offset', offset, VIEWPORT_OFFSET),
    ...toVariables('--mobile-offset', mobileOffset, MOBILE_VIEWPORT_OFFSET),
  };
}

function toVariables(
  prefix: string,
  offset: Offset | null | undefined,
  defaultValue: string
) {
  return Object.fromEntries(
    SIDES.map(side => {
      const value =
        (typeof offset === 'object' ? offset?.[side] : offset) ?? defaultValue;
      return [
        `${prefix}-${side}`,
        typeof value === 'number' ? `${value}px` : value,
      ];
    })
  );
}
