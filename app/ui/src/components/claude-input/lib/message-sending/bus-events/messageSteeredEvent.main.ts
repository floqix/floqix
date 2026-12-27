// Runs in the main process (see the top of main.ts): you've steered a message into the run that
// a chat's claude works on (see MessageSending, which publishes this on the app's event bus).
// MessageDispatcher subscribes to it, and hands the message to that claude.
import { BusEvent } from '../../../../../../../host/src/bus-events/busEvent.ts';
import type { MessageContent } from '../../../../../lib/claude-client/claudeClient.main.ts';

export class MessageSteeredEvent extends BusEvent {
  // The ID of the run, and the page's ID for the message.
  readonly runId: string;
  readonly messageId: string;
  readonly content: MessageContent;
  // Its promise resolves once the message has been dispatched, with whether it joined the run,
  // which it can't once claude has finished.
  readonly joined = Promise.withResolvers<boolean>();

  constructor(runId: string, messageId: string, content: MessageContent) {
    super();
    this.runId = runId;
    this.messageId = messageId;
    this.content = content;
  }

  // Without joined, which isn't data.
  override metadata() {
    const { runId, messageId, content } = this;
    return { runId, messageId, content };
  }
}
