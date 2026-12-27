import { HeldReply } from './heldReply.ts';

// What the model says on the mock Claude server: it repeats each message it gets, so a
// reply shows that the message went all the way there and back, but for the messages whose
// reply a test holds back.
export class ModelReplies {
  private readonly held = new Map<string, HeldReply>();

  // Its reply to message.
  static to(message: string) {
    return `You said: ${message}`;
  }

  // Holds the reply to message back, from the next time claude asks for it.
  hold(message: string) {
    const reply = new HeldReply();
    this.held.set(message, reply);
    return reply;
  }

  // What it says to message, in the parts it comes in.
  parts(message: string): AsyncIterable<string> | Iterable<string> {
    return this.held.get(message)?.parts() ?? [ModelReplies.to(message)];
  }
}
