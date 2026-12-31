// claude couldn't start, or failed to take a signal, which claude tells the app as a process
// does, with Node's code for it, when there is one.
import type { ErrorEventBody } from '../../../../../../../../host/src/protocol/interfaces/ErrorEventBody.ts';
import type { ProcessEvent } from '../../../../../../../../host/src/protocol/interfaces/ProcessEvent.ts';
import { Protocol } from '../../../../../../../../host/src/protocol/protocol.ts';
import type { ClaudeCli } from '../../../../../claude-cli/claudeCli.main.ts';
import { ProcessEventHandler } from '../processEventHandler.main.ts';

type ErrorEvent = ProcessEvent & ErrorEventBody;

export class ErrorEventHandler extends ProcessEventHandler<ErrorEvent> {
  private readonly claude: ClaudeCli;

  constructor(claude: ClaudeCli) {
    super();
    this.claude = claude;
  }

  isMatch(given: ProcessEvent): given is ErrorEvent {
    return Protocol.isError(given);
  }

  handle(given: ErrorEvent) {
    this.claude.emit('error', Object.assign(new Error(given.message), given.code === undefined ? {} : { code: given.code }));
  }
}
