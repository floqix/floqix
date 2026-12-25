// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the connections that setting up a Linux host makes to it (see LinuxSetup),
// until the setup is stopped, which ends whatever they wait for. What its scripts print goes
// to the progress of the setup, as does what the app waits for.
import timers from 'node:timers/promises';
import type { PairingRequest } from '../../../../../../../../../../lib/bridge.ts';
import type { SetupHost } from '../interfaces/SetupHost.main.ts';
import type { SetupScript } from '../interfaces/SetupScript.main.ts';
import { ScriptOutput } from '../script-output/scriptOutput.main.ts';
import { SetupFailure } from '../setupFailure.main.ts';
import type { SetupProgress } from './setupProgress.main.ts';

export class SetupConnection {
  // How long it waits once the host accepts no more connections, in ms: ufw's limit, the
  // most common, refuses the sixth within 30 seconds, and ends once none has come for that
  // long.
  private static readonly LIMIT_MS = 31_000;

  private readonly address: string;
  private readonly host: SetupHost;
  private readonly progress: SetupProgress;
  // Aborted when the setup is stopped.
  private readonly stopping = new AbortController();

  constructor(request: PairingRequest, host: SetupHost, progress: SetupProgress) {
    this.address = request.address;
    this.host = host;
    this.progress = progress;
  }

  stop() {
    this.stopping.abort();
  }

  isStopped() {
    return this.stopping.signal.aborted;
  }

  // Whether the host's SSH port accepts connections now.
  probe() {
    return this.host.probe(this.stopping.signal);
  }

  // Whether the app has a host key for the host from before.
  isKnown() {
    return this.host.isKnown();
  }

  isHostKeyTrusted() {
    return this.host.isHostKeyTrusted();
  }

  // Trusts the host key that the host presented, and gives the line that says how to reach
  // the host (see SetupHost).
  trustHostKey() {
    return this.host.trustHostKey();
  }

  // How many claude processes run on the host server there, or null when it doesn't respond.
  runningClaudes() {
    return this.connecting(() => this.host.runningClaudes());
  }

  // Runs script on the host, showing what it prints as the step's output, and resolves with
  // that once it has ended.
  runScript(script: SetupScript) {
    return this.connecting(() => this.runScriptOnce(script));
  }

  // The same, but fails at once when the host accepts no connection.
  async runScriptOnce(script: SetupScript) {
    const output = new ScriptOutput(this.progress);
    await this.host.run(script, output, this.stopping.signal);
    return output;
  }

  // Resolves in ms, or rejects at once when the setup is stopped. It calls the timer on its
  // module, where the tests put a clock of their own in its place.
  wait(ms: number) {
    return timers.setTimeout(ms, undefined, { signal: this.stopping.signal });
  }

  // Waits as long as a firewall that limits connections would have the app wait.
  waitOutLimit() {
    return this.wait(SetupConnection.LIMIT_MS);
  }

  // What connect resolves with, which connects to the host. The host has accepted
  // connections from the app by then, so when it refuses this one, the app waits as long as a
  // firewall that limits them would have it, saying so, and tries once more.
  private async connecting<Result>(connect: () => Promise<Result>): Promise<Result> {
    try {
      return await connect();
    } catch (error) {
      if (!(error instanceof SetupFailure && error.connection === 'no-connection')) throw error;
    }
    this.progress.waitFor(`${this.address} accepts no more connections for now, as a firewall that limits them does. Trying again in 30 seconds.`);
    await this.waitOutLimit();
    this.progress.goOn();
    return connect();
  }
}
