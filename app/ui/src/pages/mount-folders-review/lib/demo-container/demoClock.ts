// What a demo does by itself, such as a download that goes on, one thing after another, each a while
// after the one before. Nothing happens until it's started, so that a demo you get to later is
// still where it starts from.
export class DemoClock {
  private started = false;
  // What happens next, and in how many ms.
  private next?: () => void;
  private nextMs = 0;
  private timer?: ReturnType<typeof setTimeout>;

  start() {
    if (this.started) return;
    this.started = true;
    this.wait();
  }

  isStarted() {
    return this.started;
  }

  // Has next happen in ms, in place of what was to happen.
  after(ms: number, next: () => void) {
    this.next = next;
    this.nextMs = ms;
    if (this.started) this.wait();
  }

  // Has nothing more happen, until it's started again.
  stop() {
    clearTimeout(this.timer);
    this.started = false;
  }

  private wait() {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      const next = this.next;
      this.next = undefined;
      next?.();
    }, this.nextMs);
  }
}
