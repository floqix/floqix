// Runs in the main process (see the top of main.ts): a mock Linux host, in an app started
// with --mock-hosts, which connects to none and runs no ssh (see MockHosts), for Add a
// host's setup (LinuxSetup). Whatever its address, it's a new host, where the app's
// command runs a few seconds after the app first looks for it (see MockEvents): every
// step has something to do, takes a moment, and prints what it would on Ubuntu. Where
// setting a host up fails (see MockHosts.fails), Node.js doesn't download.
import { setTimeout as sleep } from 'node:timers/promises';
import type { PairingRequest } from '../../../../../../../../../lib/bridge.ts';
import { HostLine } from '../../../../../../../../../lib/hostLine.ts';
import { MockEvents } from '../../../../../../../../../lib/mockEvents.main.ts';
import { MockHosts } from '../../../../../../../../../lib/mockHosts.main.ts';
import { Ssh } from '../../../../../../../../../lib/ssh.main.ts';
import type { SetupHost } from './interfaces/SetupHost.main.ts';
import type { SetupScript } from './interfaces/SetupScript.main.ts';
import type { ScriptOutput } from './script-output/scriptOutput.main.ts';
import { SetupFailure } from './setupFailure.main.ts';
import type { PortAnswer } from '../../../lib/portProbe.main.ts';

export class MockSshHost implements SetupHost {
  // How long a probe takes, and a line of a script's output, in ms.
  private static readonly PROBE_MS = 1200;
  private static readonly LINE_MS = 250;

  // How long the command takes to run there, from when the app first looks, in ms.
  private static readonly COMMAND_MS = 6000;

  // The user the app's command ran as there, and the host key.
  private static readonly USER = 'me';
  private static readonly HOST_KEY = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIMockHostKeyOfALinuxHostWithMockHosts';

  private readonly request: PairingRequest;
  private readonly madeAt = Date.now();
  // Whether its host server runs.
  private serverRuns = false;

  // The host at request's address and port, where the app's command runs with its code.
  constructor(request: PairingRequest) {
    this.request = request;
  }

  async probe(signal: AbortSignal): Promise<PortAnswer> {
    await sleep(MockSshHost.PROBE_MS, undefined, { signal });
    return 'open';
  }

  async run(script: SetupScript, output: ScriptOutput, signal: AbortSignal) {
    if (!this.commandHasRun()) throw new SetupFailure(`${this.request.address} refused the app's SSH key.`, 'not-authorized');
    for (const line of this.printedBy(script)) {
      await sleep(MockSshHost.LINE_MS, undefined, { signal });
      // curl prints its progress bar to stderr, and what went wrong.
      if (line.endsWith('%') || line.startsWith('curl: ')) output.printError(`${line}\r`);
      else output.print(`${line}\n`);
    }
    output.end();
    if (output.lastError()) throw new SetupFailure(output.lastError());
    if (script.name === 'service') this.serverRuns = true;
  }

  // One where the command ran before the app looked, as a test can have it, takes the app's
  // key at once, as a host the app has set up before does.
  async isKnown() {
    return this.commandHasRun();
  }

  async isHostKeyTrusted() {
    return false;
  }

  async trustHostKey() {
    const { address, port } = this.request;
    const line = HostLine.lineOf({ kind: 'ssh', user: Ssh.USER, addresses: [{ host: address, port }], hostKey: MockSshHost.HOST_KEY });
    MockHosts.reached(line);
    return line;
  }

  async runningClaudes() {
    return this.serverRuns ? 0 : null;
  }

  private commandHasRun() {
    return MockEvents.hasHappened('command-ran', this.madeAt, MockSshHost.COMMAND_MS);
  }

  // What script prints there, a line each, as the scripts in host/linux/ do.
  private printedBy({ name }: SetupScript): string[] {
    switch (name) {
      case 'pairing':
        return ['floqix$ cat .floqix/pairing', this.request.code, `floqix: code ${this.request.code}`, `floqix: user ${MockSshHost.USER}`];
      case 'system':
        return ['floqix$ uname -sm', 'Linux x86_64', 'floqix: arch x64', 'Ubuntu 24.04', 'floqix: os Ubuntu 24.04', 'floqix$ systemctl --user is-system-running', 'running'];
      case 'node':
        if (MockHosts.fails(this.request.address)) return ['floqix$ curl -fL --progress-bar -O https://nodejs.org/dist/', 'curl: (6) Could not resolve host: nodejs.org'];
        return ['floqix$ curl -fL --progress-bar -O https://nodejs.org/dist/', '# 9.6%', '### 31.2%', '##### 54.8%', '####### 78.3%', '######### 100.0%', 'floqix$ tar -xzf node.tar.gz'];
      case 'server':
        return ['Wrote 38 files to ~/.floqix/server'];
      case 'claude':
        return [
          'floqix: installing',
          'floqix$ curl -fsSL https://claude.ai/install.sh | bash',
          'Setting up Claude Code...',
          'Claude Code successfully installed!',
          'floqix: version 2.1.353',
        ];
      case 'service':
        return ['floqix$ systemctl --user enable floqix.service', 'floqix$ systemctl --user restart floqix.service'];
      case 'log':
        return [];
    }
  }
}
