// A clock that leaves out the time that the JavaScript it's read in is held up, as it is when the
// app's main process is too busy to run it, a second at a time on GitHub's Windows runners. A timer
// that should come every TICK keeps count: the clock goes on as the one it goes by does, for up to TICK
// and HELD_UP past the timer's last turn, then waits for it, and when the timer comes late by more than
// that, the rest is left out. The mock claude prints each line of a turn at its time by this clock (see
// PrintingTurn in app/ui/src/lib/claude-cli/mock-claude-cli/), so a turn takes as long by it as it's
// scripted to, and "Worked for" says the same in every run, whenever the JavaScript is held up in it,
// and for however long. The clock never goes back, as nothing reads it while the JavaScript is held up.
// performance.now(), which the app measures how busy it is with, still counts it all.
export class SteadyClock {
  // How often its timer comes, and how late it can be without the JavaScript having been held up, in
  // ms.
  private static readonly TICK = 20;
  private static readonly HELD_UP = 50;

  // What the clock it goes by says now, a Date.now() time.
  private readonly clock: () => number;
  // How much it has left out, in ms, and when its timer last came, by the clock it goes by.
  private leftOut = 0;
  private lastTick: number;

  constructor(clock: () => number) {
    this.clock = clock;
    this.lastTick = clock();
    setInterval(this.tick, SteadyClock.TICK).unref();
  }

  // What it says now, a Date.now() time.
  readonly now = () => {
    const now = this.clock();
    return now - this.leftOut - this.heldUpAt(now);
  };

  private readonly tick = () => {
    const now = this.clock();
    this.leftOut += this.heldUpAt(now);
    this.lastTick = now;
  };

  // How much of the time since its timer last came the JavaScript was held up, at now.
  private heldUpAt(now: number) {
    return Math.max(0, now - this.lastTick - SteadyClock.TICK - SteadyClock.HELD_UP);
  }
}
