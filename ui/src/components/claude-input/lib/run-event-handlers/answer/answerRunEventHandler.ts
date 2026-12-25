// An answer of a run.
import type { RunEvent } from '@/lib/bridge';
import { RunEventHandler } from '../runEventHandler';

type AnswerRunEvent = Extract<RunEvent, { type: 'answer' }>;

export class AnswerRunEventHandler extends RunEventHandler<AnswerRunEvent> {
  isMatch(given: RunEvent): given is AnswerRunEvent {
    return given.type === 'answer';
  }

  handle(given: AnswerRunEvent) {
    this.chat.take(given.runId, given.answer);
  }
}
