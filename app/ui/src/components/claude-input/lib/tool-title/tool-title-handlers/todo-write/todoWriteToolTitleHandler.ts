// Titles an update of Claude's todos.
import { ToolCallTitle } from '../toolCallTitle.ts';
import { ToolTitleHandler } from '../toolTitleHandler.ts';
import type { ToolTitleInput } from '../toolTitleInput.ts';

export class TodoWriteToolTitleHandler extends ToolTitleHandler {
  isMatch(given: ToolTitleInput) {
    return given.step.tool === 'TodoWrite';
  }

  handle() {
    return new ToolCallTitle('Update Todos');
  }
}
