import type { WindowPage } from '../windowPage.ts';
import { SteadyClock } from './steadyClock.ts';

// The clock of the app that a test starts. It says the time that the test wants as the app starts, and
// moves on from there at its usual pace, in the main process and in the window's page alike, so a
// message's time and a turn's start are the same in every run.
export class AppClock {
  // Moves the clock of the JavaScript it runs in by offset, in milliseconds: Date.now() and a new
  // Date() with no time given, which are all the app reads the clock with, then give the time offset
  // from now. Date stays Date otherwise, so a date made from a time, and instanceof, work as they do.
  // The page runs it too, from its source (see pinIn), so it uses nothing from outside itself, and it's
  // an arrow function, whose source can be run by itself, unlike a method's.
  private static readonly move = (offset: number) => {
    const realNow = Date.now.bind(Date);
    const RealDate = Date;
    Date.now = () => realNow() + offset;
    globalThis.Date = new Proxy(RealDate, {
      construct: (target, args, newTarget) => Reflect.construct(target, args.length === 0 ? [RealDate.now()] : args, newTarget),
      apply: () => new RealDate(RealDate.now()).toString(),
    });
  };

  // How far it's ahead of the system's, in milliseconds.
  private readonly offset: number;
  // Whether the pages of the window's session have it already (see pinIn).
  private isInPages = false;

  // A clock that says now, a Date.now() time, now.
  constructor(now: number) {
    this.offset = now - Date.now();
  }

  // Has the main process go by it, less the time that its JavaScript is held up (see SteadyClock).
  pin() {
    AppClock.move(this.offset);
    Date.now = new SteadyClock(Date.now).now;
  }

  // Has page go by it too. A preload of the page's moves the page's own clock, which each page of the
  // window's session runs, so the session gets it once.
  pinIn(page: WindowPage) {
    if (this.isInPages) return;
    this.isInPages = true;
    page.preload('e2e-clock.js', `require('electron').contextBridge.executeInMainWorld({ func: ${AppClock.move.toString()}, args: [${this.offset}] });\n`);
  }
}
