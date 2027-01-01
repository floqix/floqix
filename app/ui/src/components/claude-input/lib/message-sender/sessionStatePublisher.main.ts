// Runs in the main process (see the top of main.ts), and in the tests, as it needs no Electron:
// publishes the state of each session on the app's event bus each time it changes (see
// SessionStateChangedEvent), and says which one it's in.
//
// It's the state the session is in as the sidebar shows it, wherever its claude runs, so it's
// worked out from the two that know: the chat's runs (see ChatRuns), of whether Claude works there
// or waits on you, and the page, of whether the session is still at work once a run has ended, as
// it goes straight on to the next message you've queued, or has work in the background (see
// WorkReport). So a session is done only once the page says so too.
import type { EventBus } from '../../../../../../host/src/event-bus/eventBus.ts';
import { ChatRuns } from '../chat-runs/chatRuns.main.ts';
import { SessionStateChangedEvent } from './bus-events/sessionStateChangedEvent.main.ts';

export class SessionStatePublisher {
  private readonly bus: EventBus;
  // The sessions that the page last said are at work, by the IDs of their tabs.
  private atWork = new Set<number>();
  // The state of each session, as last published, by the ID of its tab. One that has none was
  // never at work, so it's idle.
  private readonly states = new Map<number, string>();

  constructor(bus: EventBus) {
    this.bus = bus;
  }

  // The state that the session of the tab with the ID tabId is in.
  of(tabId: number) {
    return this.states.get(tabId) ?? SessionStateChangedEvent.IDLE;
  }

  // Publishes the state that the session of the tab with the ID tabId is in now, unless it was in
  // it already.
  readonly update = (tabId: number) => {
    const before = this.of(tabId);
    const now = this.stateNow(tabId);
    if (now === before) return;
    this.states.set(tabId, now);
    this.bus.publish(new SessionStateChangedEvent(tabId, now, before));
  };

  // The page says that the sessions at work are those of the tabs with the IDs tabIds.
  updateAtWork(tabIds: number[]) {
    const before = this.atWork;
    this.atWork = new Set(tabIds);
    for (const tabId of new Set([...before, ...tabIds])) this.update(tabId);
  }

  // Forgets the session of the tab with the ID tabId, as the tab is deleted.
  forget(tabId: number) {
    this.atWork.delete(tabId);
    this.states.delete(tabId);
  }

  private stateNow(tabId: number) {
    if (ChatRuns.asking(tabId)) return SessionStateChangedEvent.REQUIRES_ACTION;
    return ChatRuns.atWork(tabId) || this.atWork.has(tabId) ? SessionStateChangedEvent.RUNNING : SessionStateChangedEvent.IDLE;
  }
}
