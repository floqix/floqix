// Runs in the main process (see the top of main.ts): you've answered what Claude asked in a run,
// to allow or deny something (PermissionAnsweredEvent), or its questions
// (QuestionsAnsweredEvent). MessageSender publishes it on the app's event bus, the session's
// reader reads it once the session is active, and MessageDispatcher gives claude the answer.
import type { ClaudeRun } from '../../chat-runs/claude-run/claudeRun.main.ts';
import { SessionInputEvent } from './sessionInputEvent.main.ts';

export abstract class AnswerGivenEvent extends SessionInputEvent {
  // The run Claude asked in, and the ID of what it asked there (see PermissionRequest).
  readonly run: ClaudeRun;
  readonly requestId: string;
  // Its promise resolves once the answer has left the bus, with whether claude has it, which it
  // doesn't when it no longer waited on it.
  readonly given = Promise.withResolvers<boolean>();

  constructor(run: ClaudeRun, requestId: string) {
    super(run.page.tabId);
    this.run = run;
    this.requestId = requestId;
  }

  since() {
    return this.occurredAt;
  }

  isAnswer() {
    return true;
  }

  // Whether claude still waits on it: not once it has dropped what it asked, or is about to, as
  // you've stopped it.
  isAwaited() {
    return this.run.asked().includes(this.requestId);
  }

  // Whether Claude goes on with it, rather than stop.
  abstract letsClaudeGoOn(): boolean;

  // Gives claude the answer.
  give() {
    this.given.resolve(this.giveIn(this.run));
  }

  // Claude never gets it, as it no longer waits on it.
  drop() {
    this.given.resolve(false);
  }

  // Gives the answer to the claude that works on run, and says whether it still waited on it.
  protected abstract giveIn(run: ClaudeRun): boolean;

  // With the run's ID in place of the run, and without given, which aren't data.
  override metadata() {
    return { tabId: this.tabId, runId: this.run.id, requestId: this.requestId };
  }
}
