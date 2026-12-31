// claude has ended, which HostClaudeCli deals with (ended).
import type { Exit } from '../../../../../../../../host/src/protocol/interfaces/Exit.ts';
import type { ExitEventBody } from '../../../../../../../../host/src/protocol/interfaces/ExitEventBody.ts';
import type { ProcessEvent } from '../../../../../../../../host/src/protocol/interfaces/ProcessEvent.ts';
import { Protocol } from '../../../../../../../../host/src/protocol/protocol.ts';
import { ProcessEventHandler } from '../processEventHandler.main.ts';

type ExitEvent = ProcessEvent & ExitEventBody;

export class ExitEventHandler extends ProcessEventHandler<ExitEvent> {
  private readonly ended: (exit: Exit) => void;

  constructor(ended: (exit: Exit) => void) {
    super();
    this.ended = ended;
  }

  isMatch(given: ProcessEvent): given is ExitEvent {
    return Protocol.isExit(given);
  }

  handle(given: ExitEvent) {
    this.ended(given);
  }
}
