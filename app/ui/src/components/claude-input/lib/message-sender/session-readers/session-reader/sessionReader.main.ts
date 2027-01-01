// Runs in the main process (see the top of main.ts), and in the tests, as it needs no Electron:
// what reads the messages and answers you send one session from the app's event bus, and hands
// each on, for it to get to the session's claude (see MessageDispatcher).
//
// It may only read while the session is active, which ConcurrencyManager decides, as a project
// can have a limit on its concurrent sessions. Until then, what you've sent stays on the bus.
// Once it may, it reads all that's there for its session, and acknowledges each event as it has
// handed it on, which takes it off the bus.
import type { EventBus } from '../../../../../../../../host/src/event-bus/eventBus.ts';
import { ChatRuns } from '../../../chat-runs/chatRuns.main.ts';
import { MessageSentEvent } from '../../bus-events/messageSentEvent.main.ts';
import { SessionInputEvent } from '../../bus-events/sessionInputEvent.main.ts';

export class SessionReader {
  // The ID of the session's tab.
  readonly tabId: number;
  private readonly bus: EventBus;
  private readonly dispatch: (event: SessionInputEvent) => void;
  private active = false;

  // The reader of the session of the tab with the ID tabId, which hands what it reads to dispatch.
  // The session isn't active yet.
  constructor(tabId: number, bus: EventBus, dispatch: (event: SessionInputEvent) => void) {
    this.tabId = tabId;
    this.bus = bus;
    this.dispatch = dispatch;
  }

  isActive() {
    return this.active;
  }

  setActive(active: boolean) {
    this.active = active;
  }

  // What's on the bus for its session, of what the session can take now, the first you sent first:
  // your answers while Claude is in the middle of a run there, and your message once it isn't.
  unread() {
    const atWork = ChatRuns.atWork(this.tabId);
    return this.bus.read(SessionInputEvent).filter((event) => event.tabId === this.tabId && event.isAnswer() === atWork);
  }

  // Reads what's unread, while the session is active.
  read() {
    if (!this.active) return;
    for (const event of this.unread()) {
      this.dispatch(event);
      this.bus.acknowledge(event);
    }
  }

  // Takes your message back off the bus, while it's still there, and says whether it was.
  takeBack() {
    const messages = this.bus.read(MessageSentEvent).filter((message) => message.tabId === this.tabId);
    for (const message of messages) this.bus.acknowledge(message);
    return messages.length > 0;
  }
}
