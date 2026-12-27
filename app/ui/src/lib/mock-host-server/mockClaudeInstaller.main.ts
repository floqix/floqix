// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: a mock of Claude Code's installer on a host, which MockHostServer runs when the
// app asks it to install Claude Code there. It installs nothing: it prints the line the host
// server prints once it has downloaded Anthropic's installer, then what that installer
// printed in a container of the app's in December 2026. It downloads Claude Code, as it seems
// to, for as long as the host says (see install in MockHost), and sets it up at once after,
// after which Claude Code counts as installed there.
import type { ProcessEvent } from '../../../../host/src/interfaces/ProcessEvent.ts';
import type { ProcessEventBody } from '../../../../host/src/interfaces/ProcessEventBody.ts';
import type { MockHost } from '../interfaces/MockHost.main.ts';

export class MockClaudeInstaller {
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
    this.tell({ type: 'stdout', data: "Downloaded Anthropic's installer.\n" });
    try {
      await this.host.install?.();
    } catch (error) {
      this.tell({ type: 'stderr', data: `${error instanceof Error ? error.message : String(error)}\n` });
      this.end({ type: 'exit', code: 1 });
      return;
    }
    if (this.ended) return;
    this.host.install = undefined;
    this.tell({ type: 'stdout', data: 'Setting up Claude Code...\n\nChecking installation…\nInstalling Claude Code native build stable…\n' });
    this.tell({ type: 'stdout', data: '✔ Claude Code successfully installed!\n' });
    this.end({ type: 'exit', code: 0 });
  }

  kill() {
    this.end({ type: 'exit', signal: 'SIGTERM' });
  }

  private end<Body extends ProcessEventBody>(exit: Body) {
    this.tell(exit);
    this.ended = true;
  }

  private tell<Body extends ProcessEventBody>(body: Body) {
    if (!this.ended) this.onEvent({ process: this.name, seq: ++this.events, ...body });
  }
}
