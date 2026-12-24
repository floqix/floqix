// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: setting up a Linux host for Add a host (AddLinuxHostStep), once you've run the
// command there that authorizes the app (see AccessCommand). It goes on by itself from
// Connect, a step at a time (HostSetupSteps.ORDER), and tells the page where it has got to
// each time that changes (LinuxSetupState):
// - reach: the host accepts connections on its SSH port, which the app keeps trying for as
//   long as the dialog is open, as the host may still be booting;
// - verify: the app connects and reads the pairing code that the command wrote, which only
//   the host it ran on has, and trusts the host key it was presented with from then on;
// - system, node, server and claude: the host's operating system can run Claude Code, and it
//   gets a Node.js of the app's own, the host server, and Claude Code, unless the user has it;
// - service: the user's systemd runs the host server, now and at each boot, and the app
//   connects to it, so the page can add the host;
// - signin: Claude is signed in there, which only the user can do (see "Signing Claude in"
//   in host/CLAUDE.md, at the repository's root), so it asks them to, and waits until they
//   have.
// Everything it runs there, it runs through host, with the scripts in the host folder (see
// HostFiles). A step that fails says why and stops the setup, until you try it again. Some
// firewalls limit how many connections one machine makes, so a step makes as few as it can,
// and once the host accepts no more, waits until it does (see connecting).
import timers from 'node:timers/promises';
import type { LinuxSetupState, LinuxSetupStepId, PairingRequest } from '../../../../../../../../../../lib/bridge.ts';
import { HostLine } from '../../../../../../../../../../lib/hostLine.ts';
import type { HostFiles } from '../hostFiles.main.ts';
import { HostSetupSteps } from '../hostSetupSteps.ts';
import type { SetupHost } from '../interfaces/SetupHost.main.ts';
import type { SetupScript } from '../interfaces/SetupScript.main.ts';
import { ScriptOutput } from '../script-output/scriptOutput.main.ts';
import { SetupFailure } from '../setupFailure.main.ts';
import type { ProbeResult } from '../sshHost.main.ts';
import { NodeRelease } from './nodeRelease.main.ts';
import { SetupProgress } from './setupProgress.main.ts';

// How a step that didn't fail ended: done, or found already there.
type StepEnd = 'done' | 'found';

export class LinuxSetup {
  // How long it waits before it tries the host's port again, asks again whether the host
  // server has started, and goes back to waiting for the sign-in once it has lost the
  // connection, in ms.
  private static readonly PROBE_MS = 2000;
  private static readonly SERVER_MS = 1000;
  private static readonly SIGN_IN_MS = 5000;

  // How long it waits once the host accepts no more connections, in ms: ufw's limit, the
  // most common, refuses the sixth within 30 seconds, and ends once none has come for that
  // long.
  private static readonly LIMIT_MS = 31_000;

  // How long the host server has to start, in ms: longer than the user's shell has to print
  // its environment, which the server waits for first (see LoginEnvironment in host/src/).
  private static readonly START_MS = 30_000;

  // A pairing code, as AccessCommand makes it: 16 random bytes, in hex.
  private static readonly CODE = /^[0-9a-f]{32}$/;

  private readonly request: PairingRequest;
  private readonly host: SetupHost;
  private readonly files: HostFiles;
  private readonly progress: SetupProgress;
  // Aborted when the setup is stopped, which ends whatever it's waiting for.
  private readonly stopping = new AbortController();
  // What the steps so far found, for those after them: the line that says how to reach the
  // host, the user the app's commands run as there, its architecture, and whether the host
  // server that's running there started before the files it's now installed with.
  private reach = '';
  private user = '';
  private arch: string | undefined;
  private serverIsOutdated = false;
  // What the page adds the host with, once the app can run Claude there.
  private ready: LinuxSetupState['host'] = null;

  // The setup of host, which request names, with the scripts in files. tell is called with
  // where it has got to each time that changes.
  constructor(request: PairingRequest, host: SetupHost, files: HostFiles, tell: (state: LinuxSetupState) => void) {
    this.request = request;
    this.host = host;
    this.files = files;
    this.progress = new SetupProgress(() => {
      if (!this.stopping.signal.aborted) tell({ steps: this.progress.steps(), host: this.ready });
    });
  }

  // value, as the page sent it, as the host to set up: an address the app takes, a port, and
  // a pairing code; or null when it isn't that, as what the page sends can't be trusted.
  static requestOf(value: unknown): PairingRequest | null {
    if (!value || typeof value !== 'object' || !('address' in value) || !('port' in value) || !('code' in value)) return null;
    const { address, port, code } = value;
    if (typeof address !== 'string' || typeof port !== 'number' || typeof code !== 'string') return null;
    const host = HostLine.hostOf(address);
    return host && HostLine.portOf(String(port)) === port && LinuxSetup.CODE.test(code) ? { address: host, port, code } : null;
  }

  // Sets the host up, from the first step, and resolves once it's set up, a step has failed,
  // or it was stopped.
  run() {
    return this.runFrom(HostSetupSteps.ORDER[0]);
  }

  // Runs the step that failed again, and goes on from it, resolving as run does.
  async retry() {
    const failed = this.progress.failed();
    if (failed) await this.runFrom(failed);
  }

  // Stops the setup, as when you press Stop or close the dialog. What it has installed on the
  // host stays there, for the next time.
  stop() {
    this.stopping.abort();
  }

  private async runFrom(first: LinuxSetupStepId) {
    const { ORDER } = HostSetupSteps;
    for (const id of ORDER.slice(ORDER.indexOf(first))) {
      this.progress.start(id);
      try {
        this.progress.end(await this.runStep(id));
      } catch (error) {
        this.progress.fail(error instanceof Error ? error.message : String(error));
        return;
      }
    }
  }

  private runStep(id: LinuxSetupStepId): Promise<StepEnd> {
    switch (id) {
      case 'reach':
        return this.reachHost();
      case 'verify':
        return this.verifyHost();
      case 'system':
        return this.checkSystem();
      case 'node':
        return this.installNode();
      case 'server':
        return this.installServer();
      case 'claude':
        return this.installClaude();
      case 'service':
        return this.startServer();
      case 'signin':
        return this.signIn();
    }
  }

  // Waits until the host accepts connections on its port, saying what's wrong in the
  // meantime. A hostname that can't be resolved won't change by waiting.
  private async reachHost(): Promise<StepEnd> {
    this.progress.note(`Connecting to ${this.request.address} on port ${this.request.port}`);
    for (;;) {
      const result = await this.host.probe(this.stopping.signal);
      if (result === 'open') return 'done';
      if (result === 'unresolved') throw new SetupFailure(this.unreached(result));
      this.progress.waitFor(this.unreached(result));
      await this.wait(LinuxSetup.PROBE_MS);
    }
  }

  // Verifies that it's the host the app's command ran on, by the pairing code, or for one the
  // app has set up before, by its host key, which the app trusts already.
  private async verifyHost(): Promise<StepEnd> {
    const { address, code } = this.request;
    const output = await this.runScript(this.files.script('pairing'));
    const wasTrusted = await this.host.isHostKeyTrusted();
    if (!wasTrusted && output.told('code') !== code) {
      throw new SetupFailure(`The pairing code on ${address} doesn't match. Run this command there, then try again.`);
    }
    this.user = output.told('user') ?? '';
    this.reach = await this.host.trustHostKey();
    return wasTrusted ? 'found' : 'done';
  }

  private async checkSystem(): Promise<StepEnd> {
    const output = await this.runScript(this.files.script('system'));
    this.arch = output.told('arch');
    this.progress.say({ found: [output.told('os'), NodeRelease.buildFor(this.arch)?.archName].filter(Boolean).join(' · ') });
    return 'done';
  }

  private async installNode(): Promise<StepEnd> {
    const build = NodeRelease.buildFor(this.arch);
    if (!build) throw new SetupFailure(`Node.js has no build for the architecture of ${this.request.address}.`);
    const { arch, sha256, size } = build;
    this.progress.say({ version: NodeRelease.VERSION, size });
    return LinuxSetup.endOf(await this.runScript(this.files.script('node', { version: NodeRelease.VERSION, arch, sha256 })));
  }

  private async installServer(): Promise<StepEnd> {
    const output = await this.runScript(this.files.serverScript());
    this.serverIsOutdated = output.told('outdated') !== undefined;
    return LinuxSetup.endOf(output);
  }

  private async installClaude(): Promise<StepEnd> {
    return LinuxSetup.endOf(await this.runScript(this.files.script('claude')));
  }

  // Has the user's systemd run the host server, and waits until it responds. One that's
  // running already stays as it is, unless it started before its files were installed, when
  // it restarts with them, except while a claude runs on it, which the restart would stop.
  private async startServer(): Promise<StepEnd> {
    const claudes = await this.connecting(() => this.host.runningClaudes());
    const restarts = claudes === null || (this.serverIsOutdated && claudes === 0);
    const deadline = Date.now() + LinuxSetup.START_MS;
    await this.runScript(this.files.script('service', { action: restarts ? 'restart' : 'start' }));
    if (restarts) await this.waitForServer(deadline);
    this.ready = { reach: this.reach, user: this.user };
    return 'done';
  }

  // Resolves once the host server responds, or once it hasn't by deadline, fails with the end
  // of its log.
  private async waitForServer(deadline: number) {
    while ((await this.connecting(() => this.host.runningClaudes())) === null) {
      if (Date.now() >= deadline) {
        await this.runScript(this.files.script('log'));
        throw new SetupFailure(`The host server started on ${this.request.address}, but doesn't respond.`);
      }
      await this.wait(LinuxSetup.SERVER_MS);
    }
  }

  // Checks whether Claude is signed in there, and when it isn't, asks the user to sign in,
  // as the user it runs as there, and waits until they have.
  private async signIn(): Promise<StepEnd> {
    const output = await this.runScript(this.files.script('sign-in'));
    if (output.told('signed-in') !== undefined) return 'found';
    this.progress.say({ found: this.user });
    this.progress.needs(`${output.told('local-bin') === undefined ? '' : '~/.local/bin/'}claude auth login`);
    while (!(await this.hasSignedIn())) await this.wait(LinuxSetup.SIGN_IN_MS);
    return 'done';
  }

  // Waits, on the host, until Claude is signed in there, and resolves with whether it is: a
  // lost connection says nothing of that.
  private async hasSignedIn() {
    const output = new ScriptOutput();
    try {
      await this.connecting(() => this.host.run(this.files.script('await-sign-in'), output, this.stopping.signal));
    } catch {
      return false;
    }
    return output.told('signed-in') !== undefined;
  }

  // Runs script on the host, showing what it prints as the step's output, and resolves with
  // that once it has ended.
  private runScript(script: SetupScript) {
    return this.connecting(async () => {
      const output = new ScriptOutput(this.progress);
      await this.host.run(script, output, this.stopping.signal);
      return output;
    });
  }

  // What connect resolves with, which connects to the host. The host has accepted
  // connections from the app by then, so when it refuses this one, the app waits as long as a
  // firewall that limits them would have it, saying so, and tries once more.
  private async connecting<Result>(connect: () => Promise<Result>): Promise<Result> {
    try {
      return await connect();
    } catch (error) {
      if (!(error instanceof SetupFailure && error.couldNotConnect)) throw error;
    }
    this.progress.waitFor(`${this.request.address} accepts no more connections for now, as a firewall that limits them does. Trying again in 30 seconds.`);
    await this.wait(LinuxSetup.LIMIT_MS);
    this.progress.goOn();
    return connect();
  }

  // Resolves in ms, or rejects at once when the setup is stopped. It calls the timer on its
  // module, where the tests put a clock of their own in its place.
  private wait(ms: number) {
    return timers.setTimeout(ms, undefined, { signal: this.stopping.signal });
  }

  // How a step ended whose script says when it found what it would have installed.
  private static endOf(output: ScriptOutput): StepEnd {
    return output.told('found') === undefined ? 'done' : 'found';
  }

  // Why the app can't reach the host, by what its probe found, and what to check.
  private unreached(result: Exclude<ProbeResult, 'open'>) {
    const { address, port } = this.request;
    if (result === 'unresolved') return `Couldn't resolve the hostname ${address}. Check the address.`;
    if (result === 'refused') return `${address} refused the connection on port ${port}. Check that its SSH server is running and listens on that port.`;
    return `${address} didn't respond on port ${port}. Check that the host is on, and that no firewall blocks the port.`;
  }
}
