// Its imports come by their path rather than through @/, and with their extension, so the
// test beside this file, which Node runs, can load it.
import type { ChatMessage, ErrorMessage, ForkPoint, SentFile, UserMessage } from '../../../lib/bridge.ts';
import { MessageRoles } from '../../../lib/messageRoles.ts';
import { JoinedMessages } from './joinedMessages.ts';

// What you sent last, when Claude couldn't start on it as it isn't signed in on the chat's
// host, for the chat to send again once it is (see sendAgain in ClaudeInput.tsx, and
// SignInCard): one message, or those you sent and steered in while Claude started, which go
// as one (see JoinedMessages).
export class MessageToResend {
  readonly text: string;
  readonly files: SentFile[];
  // Where claude's session was before it: at the end of the answer before (see ForkPoint),
  // or left out when there's none, so claude starts a new conversation; and whether that's
  // known (knowsResumeAt), as it isn't when that answer doesn't say.
  readonly resumeAt?: ForkPoint;
  readonly knowsResumeAt: boolean;
  // Whether it came with the conversation as the chat opened, rather than just now.
  readonly restored: boolean;
  // The messages it's made of, and the conversation before them.
  private readonly sent: UserMessage[];
  private readonly before: ChatMessage[];

  private constructor(before: ChatMessage[], sent: UserMessage[], answer: ErrorMessage) {
    this.before = before;
    this.sent = sent;
    const { text, files } = JoinedMessages.of(sent);
    this.text = text;
    this.files = files;
    this.restored = answer.restored === true;
    const last = before.at(-1);
    this.resumeAt = last?.forkPoint;
    this.knowsResumeAt = !last || last.forkPoint !== undefined;
  }

  // The one at the end of a conversation (messages), or undefined when it doesn't end with
  // Claude not being signed in, or with a turn Claude started by itself, or once Claude
  // had started on what you asked, as when it's signed out on the way: sent again, that
  // would have it start over.
  static in(messages: ChatMessage[]) {
    const answer = messages.at(-1);
    if (!answer || !MessageRoles.isError(answer) || !answer.signIn || answer.steps?.length) return undefined;
    const rest = messages.slice(0, -1);
    const start = rest.findLastIndex((message) => message.role !== 'user') + 1;
    const sent = rest.slice(start).filter(MessageRoles.isUser);
    return sent.length > 0 ? new MessageToResend(rest.slice(0, start), sent, answer) : undefined;
  }

  // The conversation with it sent again, in the run with the ID runId, in place of the
  // answer that said Claude wasn't signed in: it keeps when you sent it, and says that
  // Claude is signed in now, with the account's email address when claude names one
  // (account).
  sentAgain(runId: string, account?: string): ChatMessage[] {
    const last = this.sent.length - 1;
    const signedIn = account === undefined ? {} : { account };
    const again = this.sent.map((message, index) => ({
      ...message,
      ...(index === 0 ? { runId } : {}),
      ...(index === last ? { signedIn } : {}),
    }));
    return [...this.before, ...again];
  }
}
