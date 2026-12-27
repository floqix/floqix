// Runs in the main process (see the top of main.ts): what a call's step keeps of what Claude
// called the tool with, by the tool's kind, each with a handler in a folder of its own. Any
// other tool's input is kept whole, while it's small enough (see StepPayloads.of).
import type { ToolStep } from '../../../../../../../lib/bridge.ts';
import { StepPayloads } from '../../../stepPayloads.main.ts';
import { AgentToolCallHandler } from './agent/agentToolCallHandler.main.ts';
import { CommandToolCallHandler } from './command/commandToolCallHandler.main.ts';
import { QuestionToolCallHandler } from './question/questionToolCallHandler.main.ts';
import type { ToolCallHandler } from './toolCallHandler.main.ts';
import { ToolCallInput } from './toolCallInput.main.ts';
import { ToolCallOutput } from './toolCallOutput.main.ts';
import { WriteToolCallHandler } from './write/writeToolCallHandler.main.ts';
import type { ToolInput } from '../../../../../../../lib/interfaces/ToolInput.ts';

export class ToolCallHandlers {
  private static readonly HANDLERS: ToolCallHandler[] = [
    new CommandToolCallHandler(),
    new WriteToolCallHandler(),
    new QuestionToolCallHandler(),
    new AgentToolCallHandler(),
  ];

  // What the step of a call to a tool of kind keeps of what Claude called it with (input).
  static handle(kind: ToolStep['kind'], input: ToolInput = {}): ToolCallOutput {
    const given = new ToolCallInput(kind, input);
    for (const handler of ToolCallHandlers.HANDLERS) {
      if (handler.isMatch(given)) return handler.handle(given);
    }
    return new ToolCallOutput(StepPayloads.of(input));
  }
}
