// Text claude printed on stdout or stderr, which claude tells the app as a process does.
import type { OutputProcessEvent } from '../../../../../../../../host/src/interfaces/OutputProcessEvent.ts';
import type { ProcessEvent } from '../../../../../../../../host/src/protocol.ts';
import type { ClaudeCli } from '../../../../../claude-cli/claudeCli.main.ts';
import { ProcessEventHandler } from '../processEventHandler.main.ts';

export class OutputEventHandler extends ProcessEventHandler<OutputProcessEvent> {
  private readonly claude: ClaudeCli;

  constructor(claude: ClaudeCli) {
    super();
    this.claude = claude;
  }

  isMatch(given: ProcessEvent): given is OutputProcessEvent {
    return given.type === 'stdout' || given.type === 'stderr';
  }

  handle(given: OutputProcessEvent) {
    this.claude.emit(given.type, given.data);
  }
}
