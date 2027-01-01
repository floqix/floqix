// Runs in the main process (see the top of main.ts): something you've sent a session for its
// Claude to go on with, a message that starts a run (MessageSentEvent), or your answer to what
// Claude asked in one (AnswerGivenEvent). It stays on the app's event bus until the session's
// reader has read it and acknowledges it, which takes as long as the session waits its turn to
// run (see SessionReader).
import { UntilAcknowledgedRetention } from '../../../../../../../host/src/bus-events/retention/untilAcknowledgedRetention.ts';
import { SessionEvent } from './sessionEvent.main.ts';

export abstract class SessionInputEvent extends SessionEvent {
  override readonly retention = new UntilAcknowledgedRetention();

  // Since when the session waits its turn with it, when it does (a Date.now() time).
  abstract since(): number;

  // Whether it answers what Claude asked, in the middle of a run, rather than starting one.
  abstract isAnswer(): boolean;
}
