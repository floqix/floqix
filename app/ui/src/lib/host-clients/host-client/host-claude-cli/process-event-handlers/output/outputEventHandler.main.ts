// Text claude printed on stdout or stderr, which claude tells the app as a process does.
import type { OutputEventBody } from '../../../../../../../../host/src/protocol/interfaces/OutputEventBody.ts';
import type { ProcessEvent } from '../../../../../../../../host/src/protocol/interfaces/ProcessEvent.ts';
import { Protocol } from '../../../../../../../../host/src/protocol/protocol.ts';
import type { ClaudeCli } from '../../../../../claude-cli/claudeCli.main.ts';
import { ProcessEventHandler } from '../processEventHandler.main.ts';

type OutputEvent = ProcessEvent & OutputEventBody;

export class OutputEventHandler extends ProcessEventHandler<OutputEvent> {
  private readonly claude: ClaudeCli;

  constructor(claude: ClaudeCli) {
    super();
    this.claude = claude;
  }

  isMatch(given: ProcessEvent): given is OutputEvent {
    return Protocol.isOutput(given);
  }

  handle(given: OutputEvent) {
    if (given.type === 'stdout') this.claude.emit('stdout', given.data);
    else this.claude.emit('stderr', given.data);
  }
}
