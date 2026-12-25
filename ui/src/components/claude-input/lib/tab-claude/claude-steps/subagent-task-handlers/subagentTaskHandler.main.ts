// The base class of what reads one of the messages claude sends about a subagent's task (see
// SubagentTaskHandlers).
import type { SubagentTaskInput } from './subagentTaskInput.main.ts';
import type { SubagentTaskOutput } from './subagentTaskOutput.main.ts';

export abstract class SubagentTaskHandler {
  // Whether given is this message.
  abstract isMatch(given: SubagentTaskInput): boolean;

  // What the message changes in the subagent's details, once isMatch has said that given is
  // it.
  abstract handle(given: SubagentTaskInput): SubagentTaskOutput;
}
