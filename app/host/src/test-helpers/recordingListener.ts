// A Listener for the tests, which records the events a process sends it, so a test can
// read them (events) or wait for one (until).
import { EventRecorder } from './eventRecorder.ts';
import type { EventMessage } from '../protocol/interfaces/EventMessage.ts';
import type { Listener } from '../host-server/interfaces/Listener.ts';

export class RecordingListener extends EventRecorder implements Listener {
  send(text: string) {
    // The lines are the server's own event messages.
    this.add(text.split('\n').filter(Boolean).map((line) => (JSON.parse(line) as EventMessage).params));
  }
}
