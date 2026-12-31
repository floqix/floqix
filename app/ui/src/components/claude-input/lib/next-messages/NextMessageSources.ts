import type { SentFile } from '../../../../lib/bridge.ts';
import type { UpcomingRun } from '../../../../lib/interfaces/UpcomingRun.ts';
import type { ResentMessage } from '../interfaces/ResentMessage.ts';
import type { MessageQueue } from '../message-queue/messageQueue.ts';
import type { MessageToResend } from '../messageToResend.ts';

// What NextMessages picks a chat's next message from, as the chat has it now.
export interface NextMessageSources {
  // Whether Claude works in the chat, so that nothing goes until it's done, and whether
  // something works on in the background there.
  working: boolean;
  hasBackgroundWork: boolean;
  // The messages you've sent that wait to go.
  queue: MessageQueue;
  // What you sent last, when Claude couldn't start on it, and how it goes again, once you've
  // asked for that.
  messageToResend?: MessageToResend;
  resent?: ResentMessage;
  // The message that asks Claude to pick up the session's task, while there's one to pick up,
  // with the task's images, and the run that it starts, once it's in line to go.
  taskPrompt?: string;
  taskImages?: SentFile[];
  taskRun?: UpcomingRun;
}
