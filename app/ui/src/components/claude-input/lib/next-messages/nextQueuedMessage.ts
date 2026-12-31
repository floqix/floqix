import type { QueuedMessage } from '../../../../lib/interfaces/QueuedMessage.ts';
import { NextMessage } from './nextMessage.ts';

// The first message of the chat's queue, once it's in line to go (see NextMessage): one you've
// just sent, or one you queued while Claude worked.
export class NextQueuedMessage extends NextMessage {
  // message is the first of the queue. One queued before the app could pick a model has no pick.
  constructor(message: QueuedMessage) {
    const { id, sentAt = Date.now(), permissionMode, pick = {} } = message;
    super({ id, sentAt, permissionMode, pick }, message);
  }
}
