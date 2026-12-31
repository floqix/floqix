import type { BusEventListing } from '@/lib/bridge';
import type { IdSource } from '@/lib/idSource';
import type { SampleSession } from '../interfaces/SampleSession';

// A turn in a made-up session: the events that a message you send causes, with the types and the
// metadata that Floqix's own events have. The message goes on the app's event bus as you send it,
// then on the host server's as it gets there, which publishes each state that the session goes
// through.
export class SampleTurn {
  // How long each event stays on its bus, in ms, over and over.
  private static readonly STAYED_MS = [7, 3, 1, 1, 2, 1];

  private readonly session: SampleSession;
  private readonly message: string;
  private readonly input: number;
  private readonly seconds: number;
  private readonly asks: boolean;

  // The turn that answers message, the input'th of the session, in so many seconds, in which Claude
  // asks for your permission or doesn't (asks).
  constructor(session: SampleSession, message: string, input: number, seconds: number, asks: boolean) {
    this.session = session;
    this.message = message;
    this.input = input;
    this.seconds = seconds;
    this.asks = asks;
  }

  // Its events, when the message is sent at a time (at, a Date.now() time), each with an ID from
  // ids and its own time, which may still be to come.
  events(at: number, ids: IdSource): BusEventListing[] {
    const { session, message, input, seconds, asks } = this;
    const { process } = session;
    const runId = `${process}-${input}`;
    const sent = { message: { runId, content: message, permissionMode: 'default' } };
    const received = { process, input, data: { type: 'user', message: { role: 'user', content: message } } };
    const asked = [this.change(seconds * 0.3, 'requires_action', 'running'), this.change(seconds * 0.6, 'running', 'requires_action')];
    const all = [
      { after: 0, type: 'MessageSentEvent', metadata: sent },
      { after: 9, type: 'MessageReceivedEvent', metadata: received },
      this.change(0.42, 'running', 'idle'),
      ...(asks ? asked : []),
      this.change(seconds, 'idle', 'running'),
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
