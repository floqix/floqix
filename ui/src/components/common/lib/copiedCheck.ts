import { useEffect, useRef, useSyncExternalStore } from 'react';

// The check a button that copies something, such as a CopyButton, shows in place of its
// icon once a copy has worked. One CopiedCheck shows one button's, made for it by
// useCopiedCheck.
export class CopiedCheck {
  // How long the check stays after a copy, in ms: long enough to notice, short enough
  // that a second copy reads as a second one.
  private static readonly SHOWN_MS = 1400;

  // Whether the check shows, the timer that hides it, and what to tell when it shows or
  // hides.
  private showing = false;
  private timer: number | undefined;
  private readonly listeners = new Set<() => void>();

  // The check of the button that calls it, made once for it, which draws the button again
  // each time the check shows or hides. Its timer stops when the button goes.
  static useCopiedCheck() {
    const made = useRef<CopiedCheck | null>(null);
    made.current ??= new CopiedCheck();
    const check = made.current;
    useSyncExternalStore(check.subscribe, check.shown);
    useEffect(() => () => check.stopTimer(), [check]);
    return check;
  }

  // Whether the check shows.
  readonly shown = () => this.showing;

  // Shows the check for its time from now, from the start again if it's showing already.
  show() {
    this.change(true);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.change(false), CopiedCheck.SHOWN_MS);
  }

  private stopTimer() {
    clearTimeout(this.timer);
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private change(showing: boolean) {
    if (this.showing === showing) return;
    this.showing = showing;
    for (const listener of this.listeners) listener();
  }
}
