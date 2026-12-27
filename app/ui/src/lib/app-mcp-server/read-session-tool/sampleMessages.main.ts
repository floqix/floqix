// What's said in a conversation, for the tests of how Claude reads one (see SessionRecord):
// messages of yours and of Claude's, and the steps Claude took on the way, as a chat keeps
// them.
import type { ClaudeMessage, Step, StoppedMessage, TextStep, ToolStep, UserMessage } from '../../bridge.ts';
import type { ToolInput } from '../../interfaces/ToolInput.ts';

export class SampleMessages {
  // A message you sent ten minutes ago, unless the test gives another time (at), or other
  // fields, such as its files.
  static user(text: string, fields: Partial<UserMessage> = {}): UserMessage {
    return { role: 'user', text, at: Date.now() - 10 * 60_000, ...fields };
  }

  // Claude's reply, after steps.
  static claude(text: string, steps: Step[] = []): ClaudeMessage {
    return { role: 'claude', text, at: Date.now(), workedMs: 1000, answerId: text, steps };
  }

  // Where you stopped Claude, after steps.
  static stopped(steps: Step[] = []): StoppedMessage {
    return { role: 'stopped', workedMs: 1000, answerId: 'stopped', steps };
  }

  // What Claude wrote between its tool calls.
  static note(text: string): TextStep {
    return { id: text, type: 'text', text };
  }

  // A call of a tool with input, which did what it was called for, unless the test gives
  // other fields, such as its status.
  static call(tool: string, input: ToolInput, fields: Partial<ToolStep> = {}): ToolStep {
    return { id: `${tool} ${JSON.stringify(input)}`, type: 'tool', tool, kind: 'tool', status: 'done', input, ...fields };
  }
}
