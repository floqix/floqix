// Carries out what comes of a chat's runs, as the main process tells it (see RunEvents), each
// kind of event with a handler of its own.
import type { RunEvent } from '@/lib/bridge';
import { AnswerRunEventHandler } from './answer/answerRunEventHandler';
import { ArtifactRunEventHandler } from './artifact/artifactRunEventHandler';
import { BackgroundRunEventHandler } from './background/backgroundRunEventHandler';
import { BusyRunEventHandler } from './busy/busyRunEventHandler';
import { PermissionsRunEventHandler } from './permissions/permissionsRunEventHandler';
import { ReplayedRunEventHandler } from './replayed/replayedRunEventHandler';
import { RunRunEventHandler } from './run/runRunEventHandler';
import { StepRunEventHandler } from './step/stepRunEventHandler';
import type { ChatRun } from './ChatRun';
import type { RunEventHandler } from './runEventHandler';

export class RunEventHandlers {
  private readonly handlers: RunEventHandler<RunEvent>[];

  constructor(chat: ChatRun) {
    this.handlers = [
      new StepRunEventHandler(chat),
      new PermissionsRunEventHandler(chat),
      new AnswerRunEventHandler(chat),
      new RunRunEventHandler(chat),
      new BackgroundRunEventHandler(chat),
      new BusyRunEventHandler(chat),
      new ReplayedRunEventHandler(chat),
      new ArtifactRunEventHandler(chat),
    ];
  }

  handle(given: RunEvent) {
    for (const handler of this.handlers) {
      if (handler.isMatch(given)) return handler.handle(given);
    }
  }
}
