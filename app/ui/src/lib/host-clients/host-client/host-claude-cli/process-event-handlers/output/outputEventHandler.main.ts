// Text claude printed on stdout or stderr, which claude tells the app as a process does.
import type { ProcessEvent } from '../../../../../../../../host/src/protocol.ts';
import type { ClaudeCli } from '../../../../../claude-cli/claudeCli.main.ts';
import { ProcessEventHandler } from '../processEventHandler.main.ts';

type OutputEvent = Extract<ProcessEvent, { type: 'stdout' | 'stderr' }>;

export class OutputEventHandler extends ProcessEventHandler<OutputEvent> {
  private readonly claude: ClaudeCli;

  constructor(claude: ClaudeCli) {
    super();
    this.claude = claude;
  }

  isMatch(given: ProcessEvent): given is OutputEvent {
    return given.type === 'stdout' || given.type === 'stderr';
  }

  handle(given: OutputEvent) {
    this.claude.emit(given.type, given.data);
  }
}
