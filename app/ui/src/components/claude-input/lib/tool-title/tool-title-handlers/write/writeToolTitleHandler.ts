// Titles a change Claude makes to a file.
import { FilePaths } from '../../../../components/message-list/lib/filePaths.ts';
import { ToolCallTitle } from '../toolCallTitle.ts';
import { ToolTitleHandler } from '../toolTitleHandler.ts';
import type { ToolTitleInput } from '../toolTitleInput.ts';
import { WriteToolTitleInput } from './writeToolTitleInput.ts';

export class WriteToolTitleHandler extends ToolTitleHandler {
  isMatch(given: ToolTitleInput) {
    return given.step.kind === 'write';
  }

  handle(given: ToolTitleInput) {
    const input = new WriteToolTitleInput(given);
    if (!input.path) return new ToolCallTitle(input.name, undefined, 'file');
    return new ToolCallTitle(input.name, FilePaths.fileBasename(input.path));
  }
}
