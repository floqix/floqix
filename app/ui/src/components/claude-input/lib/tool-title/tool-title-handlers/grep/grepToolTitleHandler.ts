// Titles a search of files' contents, with where it searches.
import { ToolCallTitle } from '../toolCallTitle.ts';
import { ToolTitleHandler } from '../toolTitleHandler.ts';
import type { ToolTitleInput } from '../toolTitleInput.ts';
import { GrepToolTitleInput } from './grepToolTitleInput.ts';

export class GrepToolTitleHandler extends ToolTitleHandler {
  isMatch(given: ToolTitleInput) {
    return given.step.tool === 'Grep';
  }

  handle(given: ToolTitleInput) {
    const input = new GrepToolTitleInput(given);
    const where = [input.path && `in ${input.path}`, input.glob && `glob: ${input.glob}`, input.type && `type: ${input.type}`].filter(Boolean);
    return new ToolCallTitle('Grep', `"${input.pattern}"${where.length > 0 ? ` (${where.join(', ')})` : ''}`);
  }
}
