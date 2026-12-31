// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: what the app writes to a claude on a host (see HostClaudeCli), each with a
// sequence number, from 1 in the order it's written, as the host server takes it (see
// write and end in app/host/src/protocol/interfaces/Requests.ts), and kept until the host has
// confirmed it. A connection can drop before the answer to an input comes, so each time
// the app connects again, it sends every input the host hasn't confirmed again, which the
// host server writes once.
import type { EndHostInput } from './interfaces/EndHostInput.main.ts';
import type { HostInput } from './interfaces/HostInput.main.ts';
import type { WriteHostInput } from './interfaces/WriteHostInput.main.ts';

export class HostInputs {
  // The inputs the host hasn't confirmed, the first written first.
  private readonly unconfirmed: HostInput[];
  // The sequence number the next input gets, and that of the last sent on the connection
  // the app has now.
  private nextNumber: number;
  private sentThrough = 0;

  // The inputs after the last the app that ran before had made (made), with those of them
  // the host hadn't confirmed (unconfirmed); or by default, the first ones.
  constructor(made = 0, unconfirmed: HostInput[] = []) {
    this.nextNumber = made + 1;
    this.unconfirmed = [...unconfirmed];
  }

  // How many inputs have been made, and those the host hasn't confirmed, for the app that
  // runs next to go on from.
  made() {
    return this.nextNumber - 1;
  }

  unconfirmedInputs() {
    return [...this.unconfirmed];
  }

  // Whether input is text written to claude, rather than the end of what's written.
  static isWrite(input: HostInput): input is WriteHostInput {
    return !('end' in input);
  }

  // Adds text written to claude (data), as a message to Claude or not (message), after the
  // inputs before it.
  addData(data: string, message = false) {
    const written: WriteHostInput = { input: this.nextNumber++, data, ...(message ? { message } : {}) };
    this.unconfirmed.push(written);
  }

  // Adds the end of what's written to claude, after the inputs before it.
  addEnd() {
    const end: EndHostInput = { input: this.nextNumber++, end: true };
    this.unconfirmed.push(end);
  }

  // The inputs the host hasn't confirmed that haven't been sent on the connection the app
  // has now, which count as sent from now on.
  takeUnsent() {
    const unsent = this.unconfirmed.filter((each) => each.input > this.sentThrough);
    const last = unsent.at(-1);
    if (last) this.sentThrough = last.input;
    return unsent;
  }

  // The host has every input up to the one whose sequence number is through, which go. The
  // next comes after it, even when the app that ran before crashed before it had saved that
  // it made them all.
  confirm(through: number) {
    this.nextNumber = Math.max(this.nextNumber, through + 1);
    while (this.unconfirmed[0] && this.unconfirmed[0].input <= through) this.unconfirmed.shift();
  }

  // The app has connected again, so none of the inputs the host hasn't confirmed has been
  // sent on this connection.
  newConnection() {
    this.sentThrough = 0;
  }
}
