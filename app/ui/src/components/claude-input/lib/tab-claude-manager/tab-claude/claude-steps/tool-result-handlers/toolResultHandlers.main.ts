// Runs in the main process (see the top of main.ts): what the result of a tool call changes on
// its step, by the tool's kind, each with a handler in a folder of its own. An agent, and any
// other tool, keeps its answer (see StepPayloads.of).
import { StepPayloads } from '../../../stepPayloads.main.ts';
import { CommandToolResultHandler } from './command/commandToolResultHandler.main.ts';
import { QuestionToolResultHandler } from './question/questionToolResultHandler.main.ts';
import type { ToolResultHandler } from './toolResultHandler.main.ts';
import type { ToolResultInput } from './toolResultInput.main.ts';
import { ToolResultOutput } from './toolResultOutput.main.ts';
import { WriteToolResultHandler } from './write/writeToolResultHandler.main.ts';

export class ToolResultHandlers {
  private static readonly HANDLERS: ToolResultHandler[] = [new CommandToolResultHandler(), new WriteToolResultHandler(), new QuestionToolResultHandler()];

  static handle(given: ToolResultInput): ToolResultOutput {
    for (const handler of ToolResultHandlers.HANDLERS) {
      if (handler.isMatch(given)) return handler.handle(given);
    }
    return new ToolResultOutput({ result: StepPayloads.of(given.text) });
  }
}
