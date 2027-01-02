import type { BusEventListing } from '@/lib/bridge';
import type { IdSource } from '@/lib/idSource';
import type { SampleSession } from '../interfaces/SampleSession';
import type { TurnCourse } from '../interfaces/TurnCourse';

// A turn in a made-up session, as the event bus of the host it's on has it: the message that gets
// there, then each state that the session goes through, with the types and the metadata that a host
// server's own events have. The app's own event bus has events of it too, which aren't here.
export class SampleTurn {
  // How long each event stays on the bus, in ms, over and over.
  private static readonly STAYED_MS = [3, 1, 1, 2, 1];

  private readonly session: SampleSession;
  private readonly message: string;
  private readonly input: number;
  private readonly course: TurnCourse;

  // The turn that answers message, the input'th of the session, and goes as course says.
  constructor(session: SampleSession, message: string, input: number, course: TurnCourse) {
    this.session = session;
    this.message = message;
    this.input = input;
    this.course = course;
  }

  // Its events, when the message gets there at a time (at, a Date.now() time), each with an ID from
  // ids and its own time, which may still be to come.
  events(at: number, ids: IdSource): BusEventListing[] {
    const { session, message, input, course } = this;
    const { seconds, asks = false, exits = false } = course;
    const received = { process: session.process, input, data: { type: 'user', message: { role: 'user', content: message } } };
    const asked = [this.change(seconds * 0.3, 'requires_action', 'running'), this.change(seconds * 0.6, 'running', 'requires_action')];
    const all = [
      { after: 0, type: 'MessageReceivedEvent', metadata: received },
      this.change(0.42, 'running', 'idle'),
      ...(asks ? asked : []),
      this.change(seconds, exits ? 'exited' : 'idle', 'running'),
    ];
    return all.map(({ after, type, metadata }, index) => {
      const receivedAt = Math.round(at + after);
      const removedAt = receivedAt + SampleTurn.STAYED_MS[index % SampleTurn.STAYED_MS.length];
      return { id: `demo-${ids.newId()}`, type, metadata, receivedAt, removedAt, onBus: false };
    });
  }

  // The event of the session's state changing, so many seconds into the turn.
  private change(seconds: number, state: string, previousState: string) {
    const { process, sessionId } = this.session;
    return { after: seconds * 1_000, type: 'SessionStateChangedEvent', metadata: { process, sessionId, state, previousState } };
  }
}
