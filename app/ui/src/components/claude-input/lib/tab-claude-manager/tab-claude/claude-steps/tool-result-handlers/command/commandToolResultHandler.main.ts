// Reads what a command printed and its exit code (see StepPayloads.commandResult), and whether
// it goes on in the background.
import { StepPayloads } from '../../../../stepPayloads.main.ts';
import { ToolResultHandler } from '../toolResultHandler.main.ts';
import type { ToolResultInput } from '../toolResultInput.main.ts';
import { ToolResultOutput } from '../toolResultOutput.main.ts';
import { CommandToolResultInput } from './commandToolResultInput.main.ts';

export class CommandToolResultHandler extends ToolResultHandler {
  isMatch(given: ToolResultInput) {
    return given.step.kind === 'command';
  }

  handle(given: ToolResultInput) {
    const { step, text, taskId } = new CommandToolResultInput(given);
    const printed = StepPayloads.commandResult(text);
    if (taskId === undefined) return new ToolResultOutput(printed);
    return new ToolResultOutput({ ...printed, background: { startedAt: Date.now(), state: 'running', ...step.background, taskId } }, taskId);
  }
}
