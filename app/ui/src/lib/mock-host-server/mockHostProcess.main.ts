// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: a process that a mock host server runs for the app (see MockHostServer): a claude
// (MockHostClaude), or Claude Code's installer (MockClaudeInstaller). It numbers the events
// that it tells the app of, as the host server does a real process's.
import type { ProcessEvent } from '../../../../host/src/protocol/interfaces/ProcessEvent.ts';
import type { ProcessEventBody } from '../../../../host/src/protocol/interfaces/ProcessEventBody.ts';
import type { MockHost } from './interfaces/MockHost.main.ts';

export abstract class MockHostProcess {
  protected readonly host: MockHost;
  private readonly name: string;
  private readonly onEvent: (event: ProcessEvent) => void;
  // How many events it has told the app of.
  private events = 0;

  // The process that the app started on host as the one named name. onEvent is told each thing
  // it does.
  constructor(name: string, host: MockHost, onEvent: (event: ProcessEvent) => void) {
    this.name = name;
    this.host = host;
    this.onEvent = onEvent;
  }

  // Ends it, as the app has the host server's kill do.
  abstract kill(): void;

  // Tells the app what it has done, as its next event.
  protected tell<Body extends ProcessEventBody>(body: Body) {
    this.events += 1;
    this.onEvent({ process: this.name, seq: this.events, ...body });
  }
}
