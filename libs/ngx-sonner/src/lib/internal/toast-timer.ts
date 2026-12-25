/** Countdown that can be paused and resumed, used to close a toast. */
export class ToastTimer {
  private timeoutId: ReturnType<typeof setTimeout> | undefined;
  private remaining: number | null = null;
  private startedAt = 0;
  private paused = false;

  constructor(private readonly onTimeout: () => void) {}

  /** Starts the countdown again. With `null`, it never ends. */
  reset(duration: number | null) {
    this.clear();
    this.remaining = duration;
    this.run();
  }

  pause() {
    if (this.paused) return;
    this.paused = true;

    if (this.timeoutId !== undefined && this.remaining !== null) {
      this.remaining -= Date.now() - this.startedAt;
    }
    this.clear();
  }

  resume() {
    if (!this.paused) return;
    this.paused = false;
    this.run();
  }

  /** Cancels the countdown until the next `reset`. */
  stop() {
    this.clear();
    this.remaining = null;
  }

  private run() {
    if (this.paused || this.remaining === null) return;
    this.startedAt = Date.now();
    this.timeoutId = setTimeout(() => {
      this.stop();
      this.onTimeout();
    }, this.remaining);
  }

  private clear() {
    clearTimeout(this.timeoutId);
    this.timeoutId = undefined;
  }
}
