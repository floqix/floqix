// Runs in the main process (see the top of main.ts): the state of a session has changed (see
// SessionStatePublisher, which publishes this on the app's event bus). A host server has one of
// its own on its bus, for each claude there.
import { SessionEvent } from './sessionEvent.main.ts';

export class SessionStateChangedEvent extends SessionEvent {
  // The states a session can be in, by claude's own names for them: running, while Claude works
  // there, or goes straight on to the next message you've queued, or a command or subagent works
  // on in the background; requires_action, while Claude waits for you to allow something or to
  // answer its questions; and idle, once Claude is done and waits for your next message, or
  // before your first.
  static readonly RUNNING = 'running';
  static readonly REQUIRES_ACTION = 'requires_action';
  static readonly IDLE = 'idle';

  // The state it's in now, and the one it was in before.
  readonly state: string;
  readonly previousState: string;

  constructor(tabId: number, state: string, previousState: string) {
    super(tabId);
    this.state = state;
    this.previousState = previousState;
  }
}
