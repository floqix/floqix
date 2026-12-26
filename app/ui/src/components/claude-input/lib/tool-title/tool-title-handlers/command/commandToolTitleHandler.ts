// Titles a command by the description Claude gave it, or else its first line.
import { ToolCallTitle } from '../toolCallTitle.ts';
import { ToolTitleHandler } from '../toolTitleHandler.ts';
import type { ToolTitleInput } from '../toolTitleInput.ts';
import { CommandToolTitleInput } from './commandToolTitleInput.ts';

export class CommandToolTitleHandler extends ToolTitleHandler {
  isMatch(given: ToolTitleInput) {
    return given.step.kind === 'command';
  }

  handle(given: ToolTitleInput) {
    const input = new CommandToolTitleInput(given);
    return new ToolCallTitle(input.tool, input.description ?? input.firstLine);
  }
}
