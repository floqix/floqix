// Runs in the main process (see the top of main.ts): you've sent a message that starts a run in
// a chat (see MessageSending, which publishes this on the app's event bus). MessageDispatcher
// subscribes to it, and has the chat's claude answer the message.
import { BusEvent } from '../../../../../../host/src/bus-events/busEvent.ts';
import type { SentMessage } from '../interfaces/SentMessage.main.ts';

export class MessageSentEvent extends BusEvent {
  readonly message: SentMessage;

  constructor(message: SentMessage) {
    super();
    this.message = message;
  }

  // The message without the page, and with the name of its host in place of the app's connection
  // to it, as neither is data.
  override metadata() {
    const { page, host, ...message } = this.message;
    return { message: { ...message, host: host?.host.name } };
  }
}
