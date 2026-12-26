// The state of a session has changed (see SessionStatePublisher, which publishes it).
import { BusEvent } from './busEvent.ts';

// One of the states a session can be in (see SessionStateChangedEvent.STATES).
export type SessionState = (typeof SessionStateChangedEvent.STATES)[number];

export class SessionStateChangedEvent extends BusEvent {
  // The states a session can be in, the first three by claude's own names for them: running,
  // while Claude works on a turn, or a command or subagent works on in the background;
  // requires_action, while Claude waits for you to allow something or to answer its questions,
  // which is over at once where the app answers for you; idle, once Claude is done and waits
  // for your next message; and exited, once the claude that worked in it has exited, however
  // it did.
  static readonly STATES = ['running', 'requires_action', 'idle', 'exited'] as const;

  // The process claude runs as, by the name the app gave it.
  readonly process: string;
  // The session's ID, as claude gives it.
  readonly sessionId: string;
  readonly state: SessionState;
  // The state it was in before, which tells a turn that was cut off, from running to exited,
  // from a claude that closed with nothing to do, from idle to exited. There's none before the
  // first that a claude says.
  readonly previousState: SessionState | undefined;

  constructor(process: string, sessionId: string, state: SessionState, previousState: SessionState | undefined) {
    super();
    this.process = process;
    this.sessionId = sessionId;
    this.state = state;
    this.previousState = previousState;
  }
}
