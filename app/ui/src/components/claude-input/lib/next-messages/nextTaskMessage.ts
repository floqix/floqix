import { NextMessage } from './nextMessage.ts';

// The message that asks Claude to pick up the session's task (see NextMessage).
export class NextTaskMessage extends NextMessage {
  override readonly picksUpTask = true;
}
