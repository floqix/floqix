// A listener, as a connection is to the processes it follows, which keeps their events.
import { EventStore } from './eventStore.ts';
import type { EventMessage } from './interfaces/EventMessage.ts';
import type { Listener } from './interfaces/Listener.ts';

export class Follower extends EventStore implements Listener {
  send(text: string) {
    // The lines are the server's own event messages.
    this.add(text.split('\n').filter(Boolean).map((line) => (JSON.parse(line) as EventMessage).params));
  }
}
