// Runs in the main process (see the top of main.ts): a mock Linux host, in an app started
// with --mock-hosts, which connects to none and runs no ssh (see MockHosts), for Add a
// host's setup (LinuxSetup). Whatever its address, it's a new host where the app's command
// has run: every step has something to do, takes a moment, and prints what it would on
// Ubuntu, and you sign in to Claude there a few seconds after the setup asks you to.
import { setTimeout as sleep } from 'node:timers/promises';
import type { PairingRequest } from '../../../../../../../../../lib/bridge.ts';
import { HostLine } from '../../../../../../../../../lib/hostLine.ts';
import { MockHosts } from '../../../../../../../../../lib/mockHosts.main.ts';
import type { SetupHost } from './interfaces/SetupHost.main.ts';
import type { SetupScript } from './interfaces/SetupScript.main.ts';
import type { ScriptOutput } from './script-output/scriptOutput.main.ts';
import type { ProbeResult } from './sshHost.main.ts';

export class MockSshHost implements SetupHost {
  // How long a probe takes, a line of a script's output, and until you've signed in to
  // Claude, in ms.
  private static readonly PROBE_MS = 1200;
  private static readonly LINE_MS = 250;
  private static readonly SIGN_IN_MS = 4000;

  // The app's user there, the user its command ran as, and the host key.
  private static readonly APP_USER = 'floqix';
  private static readonly USER = 'me';
  private static readonly HOST_KEY = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIMockHostKeyOfALinuxHostWithMockHosts';

  private readonly request: PairingRequest;
  // Whether its host server runs.
  private serverRuns = false;

  // The host at request's address and port, where the app's command has run with its code.
  constructor(request: PairingRequest) {
    this.request = request;
  }

  async probe(signal: AbortSignal): Promise<ProbeResult> {
    await sleep(MockSshHost.PROBE_MS, undefined, { signal });
    return 'open';
  }

  async run(script: SetupScript, output: ScriptOutput, signal: AbortSignal) {
    if (script.name === 'await-sign-in') await sleep(MockSshHost.SIGN_IN_MS, undefined, { signal });
    for (const line of this.printedBy(script)) {
      await sleep(MockSshHost.LINE_MS, undefined, { signal });
      // curl prints its progress bar to standard error.
      if (line.endsWith('%')) output.printError(`${line}\r`);
      else output.print(`${line}\n`);
    }
    output.end();
    if (script.name === 'service') this.serverRuns = true;
  }

  async isHostKeyTrusted() {
    return false;
  }

  async trustHostKey() {
    const { address, port } = this.request;
    const line = HostLine.lineOf({ kind: 'ssh', user: MockSshHost.APP_USER, addresses: [{ host: address, port }], hostKey: MockSshHost.HOST_KEY });
    await MockHosts.reached(line);
    return line;
  }

  async runningClaudes() {
    return this.serverRuns ? 0 : null;
  }

  // What script prints there, a line each, as the scripts in host/linux/ do.
  private printedBy({ name }: SetupScript): string[] {
    switch (name) {
      case 'pairing':
        return ['floqix$ cat .floqix/pairing', this.request.code, `floqix: code ${this.request.code}`, `floqix: user ${MockSshHost.USER}`];
      case 'system':
        return ['floqix$ uname -sm', 'Linux x86_64', 'floqix: arch x64', 'Ubuntu 24.04', 'floqix: os Ubuntu 24.04', 'floqix$ systemctl --user is-system-running', 'running'];
      case 'node':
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
      case 'sign-in':
        return ['floqix$ claude auth status', 'floqix: local-bin'];
      case 'await-sign-in':
        return ['floqix: signed-in'];
    }
  }
}
