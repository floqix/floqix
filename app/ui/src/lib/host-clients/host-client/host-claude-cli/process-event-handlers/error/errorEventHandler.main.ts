// claude couldn't start, or failed to take a signal, which claude tells the app as a process
// does, with Node's code for it, when there is one.
import type { ErrorProcessEvent } from '../../../../../../../../host/src/interfaces/ErrorProcessEvent.ts';
import type { ProcessEvent } from '../../../../../../../../host/src/protocol.ts';
import type { ClaudeCli } from '../../../../../claude-cli/claudeCli.main.ts';
import { ProcessEventHandler } from '../processEventHandler.main.ts';

export class ErrorEventHandler extends ProcessEventHandler<ErrorProcessEvent> {
  private readonly claude: ClaudeCli;

  constructor(claude: ClaudeCli) {
    super();
    this.claude = claude;
  }

  isMatch(given: ProcessEvent): given is ErrorProcessEvent {
    return given.type === 'error';
  }

  handle(given: ErrorProcessEvent) {
    this.claude.emit('error', Object.assign(new Error(given.message), given.code === undefined ? {} : { code: given.code }));
  }
}
