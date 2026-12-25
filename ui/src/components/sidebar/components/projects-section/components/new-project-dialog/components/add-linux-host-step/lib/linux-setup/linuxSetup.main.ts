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
//   connects to it, so the page can add the host, and sign Claude in there (see ClaudeSignIn
//   in claudeSignIn.main.ts).
// Everything it runs there, it runs through host, with the scripts in the host folder (see
// HostFiles). A step that fails says why and stops the setup, until you try it again. Some
// firewalls limit how many connections one machine makes, so a step makes as few as it can,
// and once the host accepts no more, waits until it does (see SetupConnection).
import type { LinuxSetupState, LinuxSetupStepId, PairingRequest } from '../../../../../../../../../../lib/bridge.ts';
import { HostLine } from '../../../../../../../../../../lib/hostLine.ts';
import type { HostFiles } from '../hostFiles.main.ts';
import { HostSetupSteps } from '../hostSetupSteps.ts';
import type { SetupHost } from '../interfaces/SetupHost.main.ts';
import type { SetupFindings } from './setup-step-handlers/SetupFindings.main.ts';
import { SetupStepHandlers } from './setup-step-handlers/setupStepHandlers.main.ts';
import { SetupStepInput } from './setup-step-handlers/setupStepInput.main.ts';
import { SetupConnection } from './setupConnection.main.ts';
import { SetupProgress } from './setupProgress.main.ts';

export class LinuxSetup {
  // A pairing code, as AccessCommand makes it: 16 random bytes, in hex.
  private static readonly CODE = /^[0-9a-f]{32}$/;

  private readonly request: PairingRequest;
  private readonly progress: SetupProgress;
  private readonly connection: SetupConnection;
  private readonly steps: SetupStepHandlers;
  // What the steps so far found, for those after them and the page.
  private findings: SetupFindings = { reach: '', user: '', arch: undefined, serverIsOutdated: false, host: null };

  // The setup of host, which request names, with the scripts in files. tell is called with
  // where it has got to each time that changes.
  constructor(request: PairingRequest, host: SetupHost, files: HostFiles, tell: (state: LinuxSetupState) => void) {
    this.request = request;
    this.progress = new SetupProgress(() => {
      if (!this.connection.isStopped()) tell({ steps: this.progress.steps(), host: this.findings.host });
    });
    this.connection = new SetupConnection(request, host, this.progress);
    this.steps = new SetupStepHandlers(this.connection, files, this.progress);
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
    this.connection.stop();
  }

  private async runFrom(first: LinuxSetupStepId) {
    const { ORDER } = HostSetupSteps;
    for (const id of ORDER.slice(ORDER.indexOf(first))) {
      this.progress.start(id);
      try {
        const { end, findings } = await this.steps.handle(new SetupStepInput(id, this.request, this.findings));
        this.findings = { ...this.findings, ...findings };
        this.progress.end(end);
      } catch (error) {
        this.progress.fail(error instanceof Error ? error.message : String(error));
        return;
      }
    }
  }
}
