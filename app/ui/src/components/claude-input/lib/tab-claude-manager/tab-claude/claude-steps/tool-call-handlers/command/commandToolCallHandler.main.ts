// Keeps a command's command, up to StepPayloads.MAX_PAYLOAD characters of it, and the
// description Claude gave it.
import { StepPayloads } from '../../../../stepPayloads.main.ts';
import { ToolCallHandler } from '../toolCallHandler.main.ts';
import type { ToolCallInput } from '../toolCallInput.main.ts';
import { ToolCallOutput } from '../toolCallOutput.main.ts';
import { CommandToolCallInput } from './commandToolCallInput.main.ts';

export class CommandToolCallHandler extends ToolCallHandler {
  isMatch(given: ToolCallInput) {
    return given.kind === 'command';
  }

  handle(given: ToolCallInput) {
    const { command, description } = new CommandToolCallInput(given);
    return new ToolCallOutput({ command: command.slice(0, StepPayloads.MAX_PAYLOAD), description });
  }
}
