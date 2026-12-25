import { createStacks } from '../lib/internal/stacks';
import { Position } from '../lib/types';

const toastAt = (id: number, position?: Position, closing = false) => ({
  id,
  position,
  closing,
});

describe('createStacks', () => {
  it('should include the default position without toasts', () => {
    expect(createStacks([], new Map(), 'top-left', 14)).toEqual([
      { position: 'top-left', toasts: [], frontHeight: undefined },
    ]);
  });

  it('should group the toasts by position, the default one first', () => {
    const stacks = createStacks(
      [toastAt(3, 'top-left'), toastAt(2), toastAt(1, 'bottom-right')],
      new Map(),
      'bottom-right',
      14
    );

    expect(
      stacks.map(({ position, toasts }) => [
        position,
        toasts.map(({ toast }) => toast.id),
      ])
    ).toEqual([
      ['bottom-right', [2, 1]],
      ['top-left', [3]],
    ]);
  });

  it('should not reserve space for the toasts that are closing', () => {
    const [stack] = createStacks(
      [toastAt(3, undefined, true), toastAt(2), toastAt(1)],
      new Map([
        [3, 90],
        [2, 50],
        [1, 60],
      ]),
      'bottom-right',
      14
    );

    expect(stack.frontHeight).toBe(50);
    expect(stack.toasts.map(({ offset }) => offset)).toEqual([0, 0, 64]);
  });

  it('should leave the gap between the toasts', () => {
    const [stack] = createStacks(
      [toastAt(2), toastAt(1)],
      new Map([
        [2, 50],
        [1, 60],
      ]),
      'bottom-right',
      0
    );

    expect(stack.toasts.map(({ offset }) => offset)).toEqual([0, 50]);
  });

  it('should skip the toasts without a height', () => {
    const [stack] = createStacks(
      [toastAt(4), toastAt(3), toastAt(2), toastAt(1)],
      new Map([
        [3, 50],
        [1, 60],
      ]),
      'bottom-right',
      14
    );

    expect(stack.frontHeight).toBe(50);
    expect(stack.toasts.map(({ offset }) => offset)).toEqual([0, 0, 64, 64]);
  });
});
