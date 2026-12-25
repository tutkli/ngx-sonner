import { Position, SwipeDirection } from '../types';
import {
  SWIPE_FLICK_DISTANCE,
  SWIPE_FLICK_VELOCITY,
  SWIPE_THRESHOLD,
} from './constants';

export type SwipeAxis = 'x' | 'y';

export type Swipe = {
  axis: SwipeAxis;
  /** Pixels moved, negative towards the left or the top. */
  amount: number;
};

/** Directions towards the edges of the screen that are next to the toast. */
export function getDefaultSwipeDirections(
  position: Position
): SwipeDirection[] {
  return position
    .split('-')
    .filter((side): side is SwipeDirection => side !== 'center');
}

export function getSwipeDirection({ axis, amount }: Swipe): SwipeDirection {
  if (axis === 'x') return amount > 0 ? 'right' : 'left';
  return amount > 0 ? 'bottom' : 'top';
}

/**
 * Applies the movement of the pointer to the toast: in full in the allowed
 * directions, dampened in their opposite ones and not at all in the other axis.
 */
export function getSwipe(
  axis: SwipeAxis,
  delta: number,
  directions: readonly SwipeDirection[]
): Swipe {
  const swipe = { axis, amount: delta };
  if (directions.includes(getSwipeDirection(swipe))) return swipe;

  const opposite = getSwipeDirection({ axis, amount: -delta });
  if (!directions.includes(opposite)) return { axis, amount: 0 };

  return { axis, amount: delta / (1.5 + Math.abs(delta) / 20) };
}

/** Whether a swipe that has ended closes the toast. */
export function isSwipeOut(
  swipe: Swipe,
  elapsed: number,
  directions: readonly SwipeDirection[]
): boolean {
  if (!directions.includes(getSwipeDirection(swipe))) return false;

  const distance = Math.abs(swipe.amount);
  return (
    distance >= SWIPE_THRESHOLD ||
    (distance >= SWIPE_FLICK_DISTANCE &&
      distance > elapsed * SWIPE_FLICK_VELOCITY)
  );
}
