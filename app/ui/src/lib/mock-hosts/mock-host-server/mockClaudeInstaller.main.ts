// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: a mock of Claude Code's installer on a host, which MockHostServer runs when the
// app asks it to install Claude Code there. It installs nothing: it goes through the stages of
// a real install (see InstallStage), each for as long as the host says (see install in
// MockHost), after which Claude Code counts as installed there. As each is done, it prints the
// line the host server prints once it has downloaded Anthropic's installer, or what that
// installer printed in a container of the app's in December 2026. A stage that fails ends it,
// in the words the host gives, where the real one would say why.
import type { ProcessEvent } from '../../../../../host/src/protocol/interfaces/ProcessEvent.ts';
import type { ProcessEventBody } from '../../../../../host/src/protocol/interfaces/ProcessEventBody.ts';
import type { InstallStage } from '../../install-stage/installStage.ts';
import { InstallStages } from '../../install-stage/installStages.ts';
import type { MockHost } from './interfaces/MockHost.main.ts';
import type { MockHostProcess } from './interfaces/MockHostProcess.main.ts';

export class MockClaudeInstaller implements MockHostProcess {
  // The stages, in the order they run, each with what it prints once it's done.
  private static readonly STAGES: { stage: InstallStage; printed: string }[] = [
    { stage: InstallStages.INSTALLER, printed: "Downloaded Anthropic's installer.\n" },
    { stage: InstallStages.CLAUDE_CODE, printed: 'Setting up Claude Code...\n\nChecking installation…\nInstalling Claude Code native build stable…\n' },
    { stage: InstallStages.SET_UP, printed: '✔ Claude Code successfully installed!\n' },
  ];

  private readonly name: string;
  private readonly host: MockHost;
  private readonly onEvent: (event: ProcessEvent) => void;
  // How many events it has had, and whether it has ended.
  private events = 0;
  private ended = false;

  // The installer the app has run on host as the process named name. onEvent is told each
  // thing it does.
  constructor(name: string, host: MockHost, onEvent: (event: ProcessEvent) => void) {
    this.name = name;
    this.host = host;
    this.onEvent = onEvent;
  }

  async run() {
    for (const { stage, printed } of MockClaudeInstaller.STAGES) {
      try {
        await this.host.install?.(stage);
      } catch (error) {
        this.fail(stage, error instanceof Error ? error.message : String(error));
        return;
      }
      if (this.ended) return;
      this.tell({ type: 'stdout', data: printed });
    }
    this.host.install = undefined;
    this.end({ type: 'exit', code: 0 });
  }

  kill() {
    this.end({ type: 'exit', signal: 'SIGTERM' });
  }

  // Ends it at stage, which failed, for the reason why: a download that fails says so on
  // stderr, and claude install, which sets Claude Code up, on stdout.
  private fail(stage: InstallStage, why: string) {
    if (stage === InstallStages.SET_UP) this.tell({ type: 'stdout', data: `✘ Couldn't install Claude Code\n\n${why}\n\n\nTry running with --force to override checks\n` });
    else this.tell({ type: 'stderr', data: `${why}\n` });
    this.end({ type: 'exit', code: 1 });
  }

  private end<Body extends ProcessEventBody>(exit: Body) {
    this.tell(exit);
    this.ended = true;
  }

  private tell<Body extends ProcessEventBody>(body: Body) {
    if (!this.ended) this.onEvent({ process: this.name, seq: ++this.events, ...body });
  }
}
