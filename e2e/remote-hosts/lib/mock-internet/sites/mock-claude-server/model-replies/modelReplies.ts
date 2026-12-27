import type { ToolCall } from '../interfaces/ToolCall.ts';
import { HeldReply } from './heldReply.ts';

// What the model says on the mock Claude server: it repeats each message it gets, so a
// reply shows that the message went all the way there and back, but for the messages whose
// reply a test holds back. For some, a test has it use tools first.
export class ModelReplies {
  private readonly held = new Map<string, HeldReply>();
  private readonly toolCalls = new Map<string, ToolCall[]>();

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

  // Has the model use tools before it replies to message, as calls has them: each once the one
  // before it has given its result.
  useTools(message: string, calls: ToolCall[]) {
    this.toolCalls.set(message, calls);
  }

  // The tool that it uses next for message, once it has used as many as used says, or undefined
  // when it's to reply.
  nextToolCall(message: string, used: number) {
    return this.toolCalls.get(message)?.[used];
  }

  // What it says to message, in the parts it comes in.
  parts(message: string) {
    return this.held.get(message)?.parts() ?? ModelReplies.whole(ModelReplies.to(message));
  }

  // text, in one part.
  private static async *whole(text: string) {
    yield text;
  }
}
