import { ToastTimer } from '../lib/internal/toast-timer';

describe('ToastTimer', () => {
  const onTimeout = vi.fn();
  let timer: ToastTimer;

  beforeEach(() => {
    vi.useFakeTimers();
    onTimeout.mockReset();
    timer = new ToastTimer(onTimeout);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should end once after its duration', () => {
    timer.reset(1000);
    vi.advanceTimersByTime(999);
    expect(onTimeout).not.toHaveBeenCalled();

    vi.advanceTimersByTime(5000);
    expect(onTimeout).toHaveBeenCalledTimes(1);
  });

  it('should keep the remaining time through several pauses', () => {
    timer.reset(1000);
    vi.advanceTimersByTime(400);
    timer.pause();
    timer.pause();
    vi.advanceTimersByTime(5000);
    timer.resume();
    vi.advanceTimersByTime(400);
    timer.pause();
    vi.advanceTimersByTime(5000);
    timer.resume();

    vi.advanceTimersByTime(199);
    expect(onTimeout).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(onTimeout).toHaveBeenCalledTimes(1);
  });

  it('should wait for resume when it is reset while paused', () => {
    timer.pause();
    timer.reset(1000);
    vi.advanceTimersByTime(5000);
    expect(onTimeout).not.toHaveBeenCalled();

    timer.resume();
    vi.advanceTimersByTime(1000);
    expect(onTimeout).toHaveBeenCalledTimes(1);
  });

  it('should never end with a null duration', () => {
    timer.reset(1000);
    timer.reset(null);
    timer.pause();
    timer.resume();
    vi.advanceTimersByTime(100000);
    expect(onTimeout).not.toHaveBeenCalled();
  });

  it('should not run again after it is stopped', () => {
    timer.reset(1000);
    timer.stop();
    timer.pause();
    timer.resume();
    vi.advanceTimersByTime(5000);
    expect(onTimeout).not.toHaveBeenCalled();
  });
});
