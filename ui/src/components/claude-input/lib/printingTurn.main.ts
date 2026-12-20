// Runs in the main process (see the top of main.ts): a turn that the stand-in for claude
// is printing (see MockClaudeCli), each of its lines at its time from the turn's start,
// as claude printed it. A request of claude's to the app among them, such as one to use a
// tool, holds the lines after it until the app answers it, as claude waits on the answer,
// and each then comes as long after the answer as it came after the request. It needs
// nothing of Electron's, so the tests beside it can load it.
import type { MockMessage } from './interfaces/MockMessage.main.ts';

export class PrintingTurn {
  // The turn's lines, each a line of claude's stream-json, with when it comes and
  // whether it has been printed.
  private readonly lines: { at: number; line: string; printed: boolean }[];
  private readonly print: (message: object) => void;
  private readonly onPrinted: () => void;
  // The timers that print the lines to come.
  private timers: NodeJS.Timeout[] = [];
  // The request the turn waits on the app's answer to: its ID and when it came, or null.
  private waitingOn: { id: string; at: number } | null = null;
  private stopped = false;

  // Prints lines through print, each as one of claude's messages, at its time from now,
  // and calls onPrinted once the last is, unless that's a request the turn waits on.
  constructor(lines: MockMessage[], print: (message: object) => void, onPrinted: () => void) {
    this.lines = lines.map(({ at, line }) => ({ at, line, printed: false }));
    this.print = print;
    this.onPrinted = onPrinted;
    this.printRestAfter(0);
  }

  // Whether the turn waits on the app's answer to the request with the ID id.
  waitsOn(id: string | undefined) {
    return this.waitingOn !== null && this.waitingOn.id === id;
  }

  // Whether every line of the turn has been printed.
  isPrinted() {
    return this.lines.every((each) => each.printed);
  }

  // Has the rest of the turn come, now that the app has answered the request it waited
  // on: each line as long after now as it came after the request.
  goOn() {
    const asked = this.waitingOn?.at ?? 0;
    this.waitingOn = null;
    this.printRestAfter(asked);
  }

  // Stops the turn, so no more of it comes.
  stop() {
    this.stopped = true;
    this.cancelTimers();
  }

  // Those of the turn's first count lines that haven't been printed, as claude's messages,
  // such as a turn's opening, which a turn stopped before it opened still prints.
  unprintedOf(count: number) {
    return this.lines
      .slice(0, count)
      .filter((each) => !each.printed)
      .map((each) => PrintingTurn.messageIn(each.line));
  }

  // Has each line that hasn't been printed printed at its time, less after, which has
  // passed already.
  private printRestAfter(after: number) {
    this.timers = this.lines.flatMap((each, index) => (each.printed ? [] : [setTimeout(() => this.printLine(index), Math.max(0, each.at - after))]));
  }

  // Prints the line with that index, and says so once the turn's last line is printed.
  // A request holds the turn from before it's printed, as the app may answer it as it
  // reads it, as it does a call you've allowed already.
  private printLine(index: number) {
    const entry = this.lines[index];
    entry.printed = true;
    const message = PrintingTurn.messageIn(entry.line);
    const request = PrintingTurn.requestIn(message);
    if (request !== undefined) this.holdFor(request, entry.at);
    this.print(message);
    if (request === undefined && !this.stopped && this.isPrinted()) this.onPrinted();
  }

  // Holds the rest of the turn until the app answers the request with the ID id, which
  // came at at.
  private holdFor(id: string, at: number) {
    this.cancelTimers();
    this.waitingOn = { id, at };
  }

  private cancelTimers() {
    for (const timer of this.timers) clearTimeout(timer);
    this.timers = [];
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
