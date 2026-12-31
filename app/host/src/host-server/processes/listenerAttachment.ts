// A listener attached to a process (see Processes.attach) from after one of its events,
// which hasn't started following it yet: where the process has got to (result), which the
// server answers attach with first, and follow(), which sends the listener the events
// after that one, and then has it get each later one as it comes. The server calls follow
// just after sending result, in the same turn, so no event comes between.
import type { Listener } from '../interfaces/Listener.ts';
import type { Process } from './interfaces/Process.ts';
import type { ProcessState } from '../../protocol/interfaces/ProcessState.ts';

export class ListenerAttachment {
  readonly result: ProcessState;
  private readonly proc: Process;
  private readonly after: number;
  private readonly listener: Listener;

  constructor(proc: Process, after: number, listener: Listener, result: ProcessState) {
    this.proc = proc;
    this.after = after;
    this.listener = listener;
    this.result = result;
  }

  follow() {
    const missed = this.proc.events.after(this.after);
    if (missed) this.listener.send(missed);
    this.proc.listeners.add(this.listener);
  }
}
