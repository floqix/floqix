// The base class of what reads the result of a call to one kind of tool (see
// ToolResultHandlers).
import type { ToolResultInput } from './toolResultInput.main.ts';
import type { ToolResultOutput } from './toolResultOutput.main.ts';

export abstract class ToolResultHandler {
  // Whether given is the result of a call to this kind of tool.
  abstract isMatch(given: ToolResultInput): boolean;

  // What the result changes on the call's step, once isMatch has said that given is such a
  // result.
  abstract handle(given: ToolResultInput): ToolResultOutput;
}
