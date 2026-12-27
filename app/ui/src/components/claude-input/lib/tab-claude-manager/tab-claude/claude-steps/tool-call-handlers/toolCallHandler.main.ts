// The base class of what picks what the step of a call to one kind of tool keeps of the call
// (see ToolCallHandlers).
import type { ToolCallInput } from './toolCallInput.main.ts';
import type { ToolCallOutput } from './toolCallOutput.main.ts';

export abstract class ToolCallHandler {
  // Whether given is a call to this kind of tool.
  abstract isMatch(given: ToolCallInput): boolean;

  // What the step keeps, once isMatch has said that given is such a call.
  abstract handle(given: ToolCallInput): ToolCallOutput;
}
