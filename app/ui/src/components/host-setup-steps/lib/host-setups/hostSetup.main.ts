// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: a setup of a host that goes on by itself while the dialog that asked for it is
// open: getting the app's container running on the local machine (LocalSetup), or waiting for
// what the command starts on a remote host (RemoteSetup). It runs until it ends (run), or
// it's stopped (stop), and tells where it has got to each time that changes, as State says it.
import timers from 'node:timers/promises';
import { isDeepStrictEqual } from 'node:util';
import type { StoppableSetup } from './StoppableSetup.main.ts';

export abstract class HostSetup<State> implements StoppableSetup {
  private readonly tell: (state: State) => void;
  private readonly stopping = new AbortController();
  // Where it last said it had got to.
  private said?: State;

  constructor(tell: (state: State) => void) {
    this.tell = tell;
  }

  // Sets the host up, and resolves as it ends, however it does.
  async run() {
    try {
      await this.setUp();
    } catch (error) {
      this.say(this.failed(error));
    }
  }

  // Ends it, where it has got to, with what it had under way, after which it tells nothing
  // more.
  stop() {
    this.stopping.abort();
  }

  // Sets the host up, step by step, saying each (say), and rejects with what kept it
  // from going on.
  protected abstract setUp(): Promise<void>;

  // Where error, which setUp rejected with, leaves it.
  protected abstract failed(error: unknown): State;

  // Ends what a step has under way, once the setup is stopped.
  protected signal() {
    return this.stopping.signal;
  }

  // Tells state, when it differs from what was told last, unless the setup was stopped.
  protected say(state: State) {
    if (this.stopping.signal.aborted || isDeepStrictEqual(state, this.said)) return;
    this.said = state;
    this.tell(state);
  }

  // Waits ms, or rejects at once when the setup is stopped. The wait is taken from its
  // module as it starts, so that a test can mock the clock.
  protected async wait(ms: number) {
    await timers.setTimeout(ms, undefined, { signal: this.stopping.signal });
  }
}
