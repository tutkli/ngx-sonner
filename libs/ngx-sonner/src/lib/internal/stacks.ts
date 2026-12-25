import { ActiveToast, Position, ToastT } from '../types';
import { GAP } from './constants';

export type ToastHeights = ReadonlyMap<ToastT['id'], number>;

export type StackedToast = {
  toast: ActiveToast;
  /** Distance in pixels to the edge of an expanded stack. */
  offset: number;
};

export type ToastStack = {
  position: Position;
  toasts: StackedToast[];
  /** Height of the first measured toast, which the rest take when collapsed. */
  frontHeight: number | undefined;
};

/**
 * Groups the toasts by position, starting with the default one, which is
 * always included. Toasts that are closing or without a height do not take
 * up space.
 */
export function createStacks(
  toasts: ActiveToast[],
  heights: ToastHeights,
  defaultPosition: Position
): ToastStack[] {
  const stacks = new Map<Position, ToastStack>();
  const nextOffsets = new Map<Position, number>();

  const stackAt = (position: Position) => {
    let stack = stacks.get(position);
    if (!stack) {
      stack = { position, toasts: [], frontHeight: undefined };
      stacks.set(position, stack);
    }
    return stack;
  };

  stackAt(defaultPosition);

  for (const toast of toasts) {
    const position = toast.position ?? defaultPosition;
    const stack = stackAt(position);
    const offset = nextOffsets.get(position) ?? 0;
    const height = heights.get(toast.id);

    stack.toasts.push({ toast, offset: Math.round(offset) });

    if (height !== undefined && !toast.closing) {
      stack.frontHeight ??= height;
      nextOffsets.set(position, offset + height + GAP);
    }
  }

  return Array.from(stacks.values());
}
