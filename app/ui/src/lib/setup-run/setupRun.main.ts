// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: one run of a host's setup, of the container on the local machine (LocalContainer)
// or of a remote host (RemoteHost), which goes on by itself while the dialog that asked for it
// is open, until the host is set up, or can't be, or until signal ends it. The host says
// through it where that has got to (say), as State has it, and waits through it (wait).
import timers from 'node:timers/promises';
import { isDeepStrictEqual } from 'node:util';

export class SetupRun<State> {
  // Ends the run, once it's aborted, with what the host has under way for it.
  readonly signal: AbortSignal;
  private readonly tell: (state: State) => void;
  // Where it last said it had got to.
  private said?: State;

  // A run that tells whoever asked for it where it has got to (tell), until signal ends it.
  constructor(tell: (state: State) => void, signal: AbortSignal) {
    this.tell = tell;
    this.signal = signal;
  }

  // Tells state, when it differs from what was told last, unless the run has been ended.
  say(state: State) {
    if (this.signal.aborted || isDeepStrictEqual(state, this.said)) return;
    this.said = state;
    this.tell(state);
  }

  // Waits ms, or rejects at once when the run is ended. The wait is taken from its module as it
  // starts, so that a test can mock the clock.
  async wait(ms: number) {
    await timers.setTimeout(ms, undefined, { signal: this.signal });
  }
}
