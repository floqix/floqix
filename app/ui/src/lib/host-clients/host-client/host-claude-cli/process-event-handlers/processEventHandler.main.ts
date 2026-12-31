// The base class of what carries out one kind of event of a claude on a host (see
// ProcessEventHandlers), which is its input: ProcessEvent types what each kind says. Nothing
// comes back of an event, so a handler returns nothing.
import type { ProcessEvent } from '../../../../../../../host/src/protocol/interfaces/ProcessEvent.ts';

export abstract class ProcessEventHandler<Event extends ProcessEvent> {
  // Whether given is an event of this kind.
  abstract isMatch(given: ProcessEvent): given is Event;

  // Carries out the event, once isMatch has said that it's of this kind.
  abstract handle(given: Event): void;
}
