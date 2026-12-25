import {
  getDefaultSwipeDirections,
  getSwipe,
  isSwipeOut,
} from '../lib/internal/swipe';

describe('swipe', () => {
  it('should allow the directions towards the edges by default', () => {
    expect(getDefaultSwipeDirections('top-left')).toEqual(['top', 'left']);
    expect(getDefaultSwipeDirections('bottom-center')).toEqual(['bottom']);
  });

  it('should follow the pointer in the allowed directions', () => {
    expect(getSwipe('x', 30, ['right'])).toEqual({ axis: 'x', amount: 30 });
    expect(getSwipe('y', -30, ['top'])).toEqual({ axis: 'y', amount: -30 });
  });

  it('should dampen the movement in the opposite direction', () => {
    expect(getSwipe('x', -30, ['right'])).toEqual({ axis: 'x', amount: -10 });
  });

  it('should not move in an axis without allowed directions', () => {
    expect(getSwipe('x', 30, ['bottom'])).toEqual({ axis: 'x', amount: 0 });
  });

  it.each([
    { name: 'a long slow swipe', amount: 45, elapsed: 5000, expected: true },
    { name: 'a short quick swipe', amount: 20, elapsed: 100, expected: true },
    { name: 'a short slow swipe', amount: 20, elapsed: 1000, expected: false },
    { name: 'a shaky click', amount: 5, elapsed: 10, expected: false },
    { name: 'the wrong direction', amount: -60, elapsed: 50, expected: false },
  ])('should return $expected for $name', ({ amount, elapsed, expected }) => {
    expect(isSwipeOut({ axis: 'x', amount }, elapsed, ['right'])).toBe(
      expected
    );
  });
});
