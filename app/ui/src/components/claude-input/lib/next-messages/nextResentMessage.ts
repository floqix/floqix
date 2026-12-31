import type { ChatMessage } from '../../../../lib/bridge.ts';
import type { ResentMessage } from '../interfaces/ResentMessage.ts';
import { MessageToResend } from '../messageToResend.ts';
import type { SessionToResume } from '../sessionToResume.ts';
import { NextMessage } from './nextMessage.ts';

// What you sent before Claude was signed in on the chat's host, which goes again now that it is
// (see NextMessage, and sendAgain in ClaudeInput.tsx). claude's session goes back to before it,
// so Claude gets it once.
export class NextResentMessage extends NextMessage {
  override readonly goesAgain = true;
  // The account Claude is signed in as, when claude names one.
  private readonly account?: string;
  private readonly message: MessageToResend;
  private readonly goesBack: boolean;

  // resent is how it goes again, and message what does. Going back takes another claude, so
  // while the chat's still has work in the background (hasBackgroundWork), which would end with
  // it, the session stays as it is.
  constructor(resent: ResentMessage, message: MessageToResend, hasBackgroundWork: boolean) {
    super(resent, message);
    this.account = resent.account;
    this.message = message;
    this.goesBack = message.knowsResumeAt && !hasBackgroundWork;
  }

  // In place of the answer that said Claude wasn't signed in.
  override shownIn(messages: ChatMessage[]) {
    return MessageToResend.in(messages)?.sentAgain(this.id, this.account) ?? messages;
  }

  override begunIn(messages: ChatMessage[]) {
    return this.shownIn(messages);
  }

  override sessionToAsk(session: SessionToResume) {
    if (!this.goesBack) return session.forAsk();
    return this.message.resumeAt ? { forkFrom: this.message.resumeAt } : {};
  }

  override beginIn(session: SessionToResume) {
    if (this.goesBack) session.rolledBack(this.message.resumeAt);
  }
}
