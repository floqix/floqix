// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: setting up a Linux host for Add a host (AddLinuxHostStep). It goes on by itself
// from the moment the page has the host's address, a step at a time (HostSetupSteps.ORDER),
// and tells the page where it has got to each time that changes (LinuxSetupState):
// - reach: the host accepts connections on its SSH port, which the app keeps trying for as
//   long as the dialog is open, as the host may still be booting;
// - verify: the app logs in, once the user has run the command there that authorizes it (see
//   AccessCommand), which it tries again and again, at a pace that doesn't get it blocked
//   (LoginPace), and reads the pairing code that the command wrote, which only the host it
//   ran on has, and trusts the host key it was presented with from then on;
// - system, node, server and claude: the host's operating system can run Claude Code, and it
//   gets a Node.js of the app's own, the host server, and Claude Code, unless the user has it;
// - service: the user's systemd runs the host server, now and at each boot, and the app
//   connects to it, so the page can add the host, and sign Claude in there (see ClaudeSignIn
//   in claudeSignIn.main.ts).
// Everything it runs there, it runs through host, with the scripts in the host folder (see
// HostFiles). A step that fails says why and stops the setup, until you try it again. Some
// firewalls limit how many connections one machine makes, so a step makes as few as it can,
// and once the host accepts no more, waits until it does (see SetupConnection).
import type { CommandTiming, LinuxSetupState, LinuxSetupStepId, PairingRequest } from '../../../../../../../../../../lib/bridge.ts';
import type { HostFiles } from '../hostFiles.main.ts';
import { HostSetupSteps } from '../hostSetupSteps.ts';
import type { SetupHost } from '../interfaces/SetupHost.main.ts';
import type { LoginPace } from './loginPace.main.ts';
import type { SetupFindings } from './setup-step-handlers/SetupFindings.main.ts';
import { SetupStepHandlers } from './setup-step-handlers/setupStepHandlers.main.ts';
import { SetupStepInput } from './setup-step-handlers/setupStepInput.main.ts';
import { SetupConnection } from './setupConnection.main.ts';
import { SetupProgress } from './setupProgress.main.ts';

export class LinuxSetup {
  private readonly request: PairingRequest;
  private readonly pace: LoginPace;
  private readonly progress: SetupProgress;
  private readonly connection: SetupConnection;
  private readonly steps: SetupStepHandlers;
  // What the steps so far found, for those after them and the page.
  private findings: SetupFindings = { reach: '', user: '', arch: undefined, serverIsOutdated: false, host: null };

  // The setup of host, which request names, with the scripts in files, logging in at pace
  // until the command has run there. tell is called with where it has got to each time that
  // changes.
  constructor(request: PairingRequest, host: SetupHost, files: HostFiles, pace: LoginPace, tell: (state: LinuxSetupState) => void) {
    this.request = request;
    this.pace = pace;
    this.progress = new SetupProgress(() => {
      if (!this.connection.isStopped()) tell({ steps: this.progress.steps(), host: this.findings.host });
    });
    this.connection = new SetupConnection(request, host, this.progress);
    this.steps = new SetupStepHandlers(this.connection, files, pace, this.progress);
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

  // The command may have run on the host, soon or by now, so the setup logs in to see.
  commandMayHaveRun(timing: CommandTiming) {
    this.pace.commandMayHaveRun(timing);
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
