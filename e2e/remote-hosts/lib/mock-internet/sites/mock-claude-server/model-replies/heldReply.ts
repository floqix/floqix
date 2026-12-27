import { TimeLimit } from '../../../../../../lib/app/timeLimit.ts';

// A reply that the model has started on, and goes on with only once a test has it finish,
// so that Claude is at work for as long as the test needs (see ModelReplies.hold).
export class HeldReply {
  // What it says first.
  static readonly START = 'Let me see. ';

  // How long claude may take to ask for it, in ms.
  private static readonly LONGEST_MS = 120_000;

  private readonly asked = Promise.withResolvers<void>();
  private readonly rest = Promise.withResolvers<string>();

  // Resolves once claude has asked for it.
  started() {
    return TimeLimit.on(this.asked.promise, HeldReply.LONGEST_MS, "claude hadn't asked for its reply after 2 minutes.");
  }

  // Has the model say text, and end the reply.
  finish(text: string) {
    this.rest.resolve(text);
  }

  // What the model says, as it says it. claude asks for it again when its connection drops.
  async *parts() {
    this.asked.resolve();
    yield HeldReply.START;
    yield await this.rest.promise;
  }
}
