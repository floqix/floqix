// Runs in the main process (see the top of main.ts): a turn that the mock claude
// is printing (see MockClaudeCli), each of its lines at its time from the turn's start,
// as claude printed it. A request of claude's to the app among them, such as one to use a
// tool, holds the lines after it until the app answers it, as claude waits on the answer,
// and each then comes as long after the answer as it came after the request. Lines at the
// request's own time still come, so Claude can ask for several things at once, as when
// several of its subagents do, and the rest then waits until the app has answered them all,
// but for what one of those subagents goes on to do once the app has answered its own (after;
// see MockMessage). It needs nothing of Electron's, so the tests beside it can load it.
//
// Each line comes at its time by the clock, Date.now(), as that's what the app tells how long
// Claude worked by. A timer alone wouldn't do: it goes on while the main process is held up,
// when the e2e tests' clock stops (see SteadyClock in e2e/lib/main-process/lib/app-clock/), so
// where one comes before its line is due, the line waits for the rest.
import type { MockMessage } from './interfaces/MockMessage.main.ts';

type PrintingLine = MockMessage & { printed: boolean; due: number };

export class PrintingTurn {
  // The turn's lines, each a line of claude's stream-json, with when it comes, whether it
  // has been printed, and when it's due, as a Date.now() time, or Infinity while it waits on
  // an answer of the app's.
  private readonly lines: PrintingLine[];
  private readonly print: (message: object) => void;
  private readonly onPrinted: () => void;
  // The requests the turn waits on the app's answers to, by their IDs, and when they came.
  private readonly waitingOn = new Set<string>();
  private askedAt = 0;
  // The timer for the next line that's due.
  private timer?: NodeJS.Timeout;
  private stopped = false;

  // Prints lines through print, each as one of claude's messages, at its time from now,
  // and calls onPrinted once the last is, unless that's a request the turn waits on.
  constructor(lines: MockMessage[], print: (message: object) => void, onPrinted: () => void) {
    this.lines = lines.map((each) => ({ ...each, printed: false, due: Infinity }));
    this.print = print;
    this.onPrinted = onPrinted;
    this.printRest(0);
  }

  // Whether the turn waits on the app's answer to the request with the ID id.
  waitsOn(id?: string) {
    return id !== undefined && this.waitingOn.has(id);
  }

  // Whether the turn is over: every line of it has been printed, and the app has answered
  // each request in it.
  isOver() {
    return this.waitingOn.size === 0 && this.lines.every((each) => each.printed);
  }

  // Takes in that the app has answered the request with the ID id. What comes after that one
  // alone comes then, and once the app has answered each that the turn waits on, so does the
  // rest of the turn, each line as long after now as it came after the requests.
  answered(id: string) {
    this.waitingOn.delete(id);
    this.printRest(this.askedAt, id);
    if (this.waitingOn.size === 0) this.printRest(this.askedAt);
  }

  // Stops the turn, so no more of it comes.
  stop() {
    this.stopped = true;
    clearTimeout(this.timer);
  }

  // Those of the turn's first count lines that haven't been printed, as claude's messages,
  // such as a turn's opening, which a turn stopped before it opened still prints.
  unprintedOf(count: number) {
    return this.lines
      .slice(0, count)
      .filter((each) => !each.printed)
      .map((each) => PrintingTurn.messageIn(each.line));
  }

  // Has each line that comes after the app's answer to the request with the ID after, or
  // with none, each of the turn's own lines, printed at its time, less passed, which has
  // passed already, but for those that have been printed.
  private printRest(passed: number, after?: string) {
    const now = Date.now();
    for (const each of this.lines.filter((line) => !line.printed && line.after === after)) each.due = now + Math.max(0, each.at - passed);
    this.waitForNext();
  }

  // Waits until the next line is due, then prints it.
  private waitForNext() {
    clearTimeout(this.timer);
    const next = this.next();
    if (next) this.timer = setTimeout(() => this.printDue(), next.due - Date.now());
  }

  // Prints the lines that are due by now, one after another, then waits for the next. That's
  // the one the timer was for when the clock stopped meanwhile, so it isn't due yet.
  private printDue() {
    for (let next = this.next(); next && next.due <= Date.now(); next = this.next()) this.printLine(next);
    this.waitForNext();
  }

  // The next line to come, the turn's first of those due at the same time, or undefined when
  // none is to come, such as while the rest waits on an answer of the app's.
  private next() {
    if (this.stopped) return undefined;
    const coming = this.lines.filter((each) => !each.printed && each.due < Infinity);
    return coming.toSorted((one, other) => one.due - other.due).at(0);
  }

  // Prints one of the turn's lines (entry), and says so once the turn's last line is printed.
  // A request holds the turn from before it's printed, as the app may answer it as it
  // reads it, as it does a call you've allowed already. One of a subagent's that goes on
  // by itself holds only that subagent.
  private printLine(entry: PrintingLine) {
    entry.printed = true;
    const message = PrintingTurn.messageIn(entry.line);
    const request = entry.after === undefined ? PrintingTurn.requestIn(message) : undefined;
    if (request !== undefined) this.holdFor(request, entry.at);
    this.print(message);
    if (request === undefined && !this.stopped && this.isOver()) this.onPrinted();
  }

  // Holds what comes later in the turn until the app answers the request with the ID id,
  // which came at at.
  private holdFor(id: string, at: number) {
    this.waitingOn.add(id);
    this.askedAt = at;
    for (const each of this.lines.filter((line) => line.at > at && line.after === undefined)) each.due = Infinity;
  }

  // One of claude's messages, from its line.
  private static messageIn(line: string) {
    // The turn's lines are claude's messages, as JSON.
    return JSON.parse(line) as { type?: unknown; request_id?: unknown };
  }

  // The ID of the request message is, when it's one of claude's to the app.
  private static requestIn(message: { type?: unknown; request_id?: unknown }) {
    return message.type === 'control_request' && typeof message.request_id === 'string' ? message.request_id : undefined;
  }
}
