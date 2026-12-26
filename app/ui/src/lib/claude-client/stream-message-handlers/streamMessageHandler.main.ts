// The base class of what takes in one kind of message that claude prints (see
// StreamMessageHandlers), and tells the listener what it says. Nothing comes back of a message,
// so a handler returns nothing.
import type { ClaudeListener } from '../interfaces/ClaudeListener.main.ts';
import type { StreamMessageInput } from './streamMessageInput.main.ts';

export abstract class StreamMessageHandler {
  // What hears of what claude does, with a method for each thing it cares about.
  protected readonly listener: Partial<ClaudeListener>;

  constructor(listener: Partial<ClaudeListener>) {
    this.listener = listener;
  }

  // Whether given is a message of this kind.
  abstract isMatch(given: StreamMessageInput): boolean;

  // Takes in a message as claude prints it, once isMatch has said that it's of this kind.
  abstract handle(given: StreamMessageInput): void;

  // Takes in a message that the app had read before it last quit, only for what it says of
  // claude as it was then, which for most kinds is nothing.
  handleEarlier(_given: StreamMessageInput) {}
}
