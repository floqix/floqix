// claude has ended, which HostClaudeCli deals with (ended).
import type { Exit } from '../../../../../../../../host/src/interfaces/Exit.ts';
import type { ExitProcessEvent } from '../../../../../../../../host/src/interfaces/ExitProcessEvent.ts';
import type { ProcessEvent } from '../../../../../../../../host/src/protocol.ts';
import { ProcessEventHandler } from '../processEventHandler.main.ts';

export class ExitEventHandler extends ProcessEventHandler<ExitProcessEvent> {
  private readonly ended: (exit: Exit) => void;

  constructor(ended: (exit: Exit) => void) {
    super();
    this.ended = ended;
  }

  isMatch(given: ProcessEvent): given is ExitProcessEvent {
    return given.type === 'exit';
  }

  handle(given: ExitProcessEvent) {
    this.ended(given);
  }
}
