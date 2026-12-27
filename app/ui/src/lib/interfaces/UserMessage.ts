import type { ChatMessage } from './ChatMessage.ts';
import type { UserMessageContent } from './UserMessageContent.ts';

// A message you sent, when (at), with the files attached to it. One that started a run
// keeps the run's ID (runId), and one steered into a run its own ID (steerId), which
// claude keeps as the message's ID in its session too, once it has taken it in. One that
// went again once Claude was signed in on the chat's host says so (signedIn), with the
// account's email address when claude names one (see MessageToResend). It has no
// workedMs, answerId, steps or forkPoint.
export interface UserMessage extends ChatMessage, UserMessageContent {
  role: 'user';
  text: string;
  at: number;
  signedIn?: { account?: string };
}
