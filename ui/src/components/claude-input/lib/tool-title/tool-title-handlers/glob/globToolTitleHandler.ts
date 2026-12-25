// Titles a search for files by their names.
import { ToolCallTitle } from '../toolCallTitle.ts';
import { ToolTitleHandler } from '../toolTitleHandler.ts';
import type { ToolTitleInput } from '../toolTitleInput.ts';
import { GlobToolTitleInput } from './globToolTitleInput.ts';

export class GlobToolTitleHandler extends ToolTitleHandler {
  isMatch(given: ToolTitleInput) {
    return given.step.tool === 'Glob';
  }

  handle(given: ToolTitleInput) {
    const input = new GlobToolTitleInput(given);
    return new ToolCallTitle('Glob', `pattern: "${input.pattern}"`);
  }
}
