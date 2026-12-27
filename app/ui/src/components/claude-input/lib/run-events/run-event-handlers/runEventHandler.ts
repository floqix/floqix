// The base class of what carries out one kind of event of a chat's runs (see
// RunEventHandlers), which is its input: RunEvent types what each kind says. Nothing comes
// back of an event, so a handler returns nothing.
import type { RunEvent } from '@/lib/bridge';
import type { ChatRun } from '../ChatRun';

export abstract class RunEventHandler<Event extends RunEvent> {
  protected readonly chat: ChatRun;

  constructor(chat: ChatRun) {
    this.chat = chat;
  }

  // Whether given is an event of this kind.
  abstract isMatch(given: RunEvent): given is Event;

  // Carries out the event, once isMatch has said that it's of this kind.
  abstract handle(given: Event): void;
}
