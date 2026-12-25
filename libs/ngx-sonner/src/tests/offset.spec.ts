import { getOffsetStyles } from '../lib/internal/offset';

describe('getOffsetStyles', () => {
  it('should use the default offsets', () => {
    expect(getOffsetStyles(null, undefined)).toEqual({
      '--offset-top': '32px',
      '--offset-right': '32px',
      '--offset-bottom': '32px',
      '--offset-left': '32px',
      '--mobile-offset-top': '16px',
      '--mobile-offset-right': '16px',
      '--mobile-offset-bottom': '16px',
      '--mobile-offset-left': '16px',
    });
  });

  it('should apply a single value to every side', () => {
    const styles = getOffsetStyles('5vw', 0);

    expect(styles['--offset-top']).toBe('5vw');
    expect(styles['--offset-left']).toBe('5vw');
    expect(styles['--mobile-offset-top']).toBe('0px');
    expect(styles['--mobile-offset-left']).toBe('0px');
  });

  it('should keep the default offset of the sides left out', () => {
    const styles = getOffsetStyles({ top: 80, left: '2rem' }, { bottom: 0 });

    expect(styles['--offset-top']).toBe('80px');
    expect(styles['--offset-left']).toBe('2rem');
    expect(styles['--offset-right']).toBe('32px');
    expect(styles['--mobile-offset-bottom']).toBe('0px');
    expect(styles['--mobile-offset-top']).toBe('16px');
  });
});
