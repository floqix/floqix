// Publishes the state of a session on the event bus each time it changes (see
// SessionStateChangedEvent), from what the claude that works in it prints. claude says the state
// itself (session_state_changed), once its environment asks it to (see ENVIRONMENT), and may say
// the one it's in already again.
//
// To claude, a session still runs while a subagent works on in the background, but not while a
// command does. As the user asked, a session isn't done until nothing works on there, so here it
// stays running for as long as claude lists anything that does (background_tasks_changed). Once
// the last of it ends, claude says the state again: running, as it tells Claude, or idle, when
// there's nothing to tell, as when you stopped the command.
//
// A claude that never says a state, such as one that only signs Claude in, works in no session,
// so nothing is published for it, not even that it exited.
import type { ChildProcessWithoutNullStreams } from 'node:child_process';
import { SessionStateChangedEvent } from '../../bus-events/sessionStateChangedEvent.ts';
import type { EventBus } from '../../event-bus/eventBus.ts';
import { IncomingLines } from '../../incoming-lines/incomingLines.ts';
import type { StateMessage } from './interfaces/StateMessage.ts';

export class SessionStatePublisher {
  // What claude needs in its environment to say its session's state, which it otherwise leaves
  // out (see https://code.claude.com/docs/en/env-vars).
  static readonly ENVIRONMENT = { CLAUDE_CODE_EMIT_SESSION_STATE_EVENTS: '1' };

  private readonly process: string;
  private readonly eventBus: EventBus;
  private readonly lines = new IncomingLines();
  // Whether anything of the session's works on in the background, by claude's last list of it.
  private worksInBackground = false;
  // The session's ID and its state, one of SessionStateChangedEvent.STATES, once claude has
  // said them.
  private sessionId?: string;
  private state?: string;

  // A publisher for the session of the claude that runs as the process named process.
  constructor(process: string, eventBus: EventBus) {
    this.process = process;
    this.eventBus = eventBus;
  }

  // Publishes the state of the session that claude (child), just started as the process named
  // process, works in, from the first it says until it exits. What child prints comes as text.
  static follow(child: ChildProcessWithoutNullStreams, process: string, eventBus: EventBus) {
    const publisher = new SessionStatePublisher(process, eventBus);
    child.stdout.on('data', (output: string) => publisher.read(output));
    child.on('close', () => publisher.exited());
  }

  // Takes in what claude has printed since the last time (output).
  read(output: string) {
    for (const line of this.lines.add(output)) {
      const message = SessionStatePublisher.messageIn(line);
      if (message?.type !== 'system') continue;
      if (message.subtype === 'background_tasks_changed') this.listedInBackground(message);
      else if (message.subtype === 'session_state_changed') this.saidState(message);
    }
  }

  exited() {
    this.changeTo('exited');
  }

  // The message in line, one claude printed, if it may be one of the two that this reads. Most
  // lines aren't, and some are megabytes long, so those aren't parsed.
  private static messageIn(line: string) {
    if (!line.includes('session_state_changed') && !line.includes('background_tasks_changed')) return undefined;
    try {
      // What reads the message checks each field before it uses it.
      return JSON.parse(line) as StateMessage;
    } catch {
      return undefined;
    }
  }

  // claude has listed what runs in the background now. It says the session's state after that.
  private listedInBackground({ tasks }: StateMessage) {
    this.worksInBackground = Array.isArray(tasks) && tasks.some((task) => task?.ambient !== true);
  }

  // claude has said which state its session is in. One that this doesn't know is passed over.
  private saidState({ state: said, session_id: sessionId }: StateMessage) {
    const state = SessionStateChangedEvent.STATES.find((each) => each === said);
    if (!state || typeof sessionId !== 'string') return;
    this.sessionId = sessionId;
    this.changeTo(state === 'idle' && this.worksInBackground ? 'running' : state);
  }

  // Publishes that the session's state is state now, unless it was already, or claude has said
  // of no session.
  private changeTo(state: string) {
    if (this.sessionId === undefined || state === this.state) return;
    this.eventBus.publish(new SessionStateChangedEvent(this.process, this.sessionId, state, this.state));
    this.state = state;
  }
}
