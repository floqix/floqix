import type { Tab } from '../../../../lib/bridge.ts';
import type { PlaceInLine } from '../../../../lib/interfaces/PlaceInLine.ts';

// Which sessions of a project may run now, as the user asked that a project can have a
// limit on its concurrent sessions (limit, undefined for none): of its sessions, each a tab
// (tabs, in the sidebar's order), those that run, and those that wait their turn in line.
//
// - Only a session that runs counts. One that's done, ran into a problem, or waits on you
//   to allow something or to answer its questions, leaves its place to the next in line.
// - A session goes on when you send it a message or answer it, unless that would take the
//   project past its limit: then it waits its turn.
// - The line is first come, first served, but one you've answered goes ahead of those with
//   a message, as Claude has begun on it.
// - A session that runs keeps its place from one queued message to the next. It gives it up
//   between two only while the project is past its limit, as when you've lowered it, which
//   stops no session that runs.
//
// It reads the tabs as they were when it was made, so it's made again for each question.
// Its tests run it in Node, which finds our files by their paths, with .ts.
export class SessionLine {
  private readonly limit: number | undefined;
  private readonly running: Tab[];
  // Those in line, the next first.
  private readonly waiting: Tab[];

  constructor(tabs: Tab[], limit: number | undefined) {
    this.limit = limit;
    this.running = tabs.filter(SessionLine.isRunning);
    this.waiting = tabs.filter((tab) => tab.waiting).sort(SessionLine.inOrder);
  }

  // Whether the session of tab, one of tabs, may go on now, with a message, or with your
  // answer to something Claude asked (answered).
  hasTurn(tab: Tab, answered: boolean): boolean {
    if (this.limit === undefined) return true;
    if (this.running.includes(tab)) return this.running.length <= this.limit;
    return this.countAhead(tab, answered) < this.limit - this.running.length;
  }

  // Where the session of tab, one of tabs, is in line, or undefined while it isn't in it.
  placeOf(tab: Tab): PlaceInLine | undefined {
    if (!tab.waiting) return undefined;
    const { since, answered } = tab.waiting;
    return { place: this.waiting.indexOf(tab) + 1, since, limit: this.limit, hasTurn: this.hasTurn(tab, answered) };
  }

  // How many in line go before the session of tab, which joins it if it isn't there yet.
  private countAhead(tab: Tab, answered: boolean) {
    if (tab.waiting) return this.waiting.indexOf(tab);
    return answered ? this.waiting.filter((each) => each.waiting?.answered).length : this.waiting.length;
  }

  private static isRunning(tab: Tab) {
    return Boolean(tab.working) && !tab.asking && !tab.waiting;
  }

  // The order of the line (see above).
  private static inOrder(one: Tab, other: Tab) {
    const answeredFirst = Number(other.waiting?.answered) - Number(one.waiting?.answered);
    return answeredFirst || (one.waiting?.since ?? 0) - (other.waiting?.since ?? 0);
  }
}
