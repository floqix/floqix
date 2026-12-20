import { useRef } from 'react';

// Which of several asks, made one after another and each answered later, is the latest,
// so that the answer to an earlier one, which can come after a later one was made, goes
// nowhere: as ClaudeInput drops what the main process says of a rollback you asked for,
// closed and asked for again.
export class LatestAsk {
  // How many asks have been made.
  private made = 0;

  // One for the component that calls it, made once for it.
  static useLatestAsk() {
    const latest = useRef<LatestAsk | null>(null);
    latest.current ??= new LatestAsk();
    return latest.current;
  }

  // Makes a new ask, the latest from now on, and gives it, for isLatest.
  newAsk() {
    this.made += 1;
    return this.made;
  }

  // Whether ask, from newAsk, is still the latest: no ask has been made since.
  isLatest(ask: number) {
    return ask === this.made;
  }
}
