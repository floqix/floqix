// claude has ended, which HostClaudeCli deals with (ended).
import type { Exit } from '../../../../../../../../host/src/interfaces/Exit.ts';
import type { ProcessEvent } from '../../../../../../../../host/src/protocol.ts';
import { ProcessEventHandler } from '../processEventHandler.main.ts';

type ExitEvent = Extract<ProcessEvent, { type: 'exit' }>;

export class ExitEventHandler extends ProcessEventHandler<ExitEvent> {
  private readonly ended: (exit: Exit) => void;

  constructor(ended: (exit: Exit) => void) {
    super();
    this.ended = ended;
  }

  isMatch(given: ProcessEvent): given is ExitEvent {
    return given.type === 'exit';
  }

  handle(given: ExitEvent) {
    this.ended(given);
  }
}
