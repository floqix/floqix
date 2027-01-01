// Dispatches each message to Claude that comes in to the host server (see MessageReceivedEvent)
// from the event bus to the claude it's for. The app has a MessageDispatcher of its own, which
// sends the message here from the app's event bus (see "How a message gets to Claude" in
// CLAUDE.md, beside src/).
import { MessageReceivedEvent } from '../bus-events/messageReceivedEvent.ts';
import type { EventBus } from '../event-bus/eventBus.ts';
import type { Processes } from './processes/processes.ts';

export class MessageDispatcher {
  // Dispatches the messages published on eventBus to the claudes that processes runs, from now
  // on.
  constructor(processes: Processes, eventBus: EventBus) {
    eventBus.subscribe(MessageReceivedEvent, (message) => processes.writeMessage(message));
  }
}
