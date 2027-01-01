// Carries out the events of a claude on a host, for HostClaudeCli, each kind with a handler
// of its own.
import type { Exit } from '../../../../../../../host/src/protocol/interfaces/Exit.ts';
import type { ProcessEvent } from '../../../../../../../host/src/protocol/interfaces/ProcessEvent.ts';
import type { ClaudeCli } from '../../../../claude-cli/claudeCli.main.ts';
import { ErrorEventHandler } from './error/errorEventHandler.main.ts';
import { ExitEventHandler } from './exit/exitEventHandler.main.ts';
import { LinkEventHandler } from './link/linkEventHandler.main.ts';
import { OutputEventHandler } from './output/outputEventHandler.main.ts';
import type { ProcessEventHandler } from './processEventHandler.main.ts';

export class ProcessEventHandlers {
  private readonly handlers: ProcessEventHandler<ProcessEvent>[];

  // For claude, which tells the app its events, with what to do once it has ended (ended).
  constructor(claude: ClaudeCli, ended: (exit: Exit) => void) {
    this.handlers = [new OutputEventHandler(claude), new ErrorEventHandler(claude), new LinkEventHandler(claude), new ExitEventHandler(ended)];
  }

  handle(given: ProcessEvent) {
    for (const handler of this.handlers) {
      if (handler.isMatch(given)) return handler.handle(given);
    }
  }
}
