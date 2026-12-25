// Titles a file Claude reads, with which of its lines it reads.
import { FilePaths } from '../../../../components/message-list/lib/filePaths.ts';
import { ToolCallTitle } from '../toolCallTitle.ts';
import { ToolTitleHandler } from '../toolTitleHandler.ts';
import type { ToolTitleInput } from '../toolTitleInput.ts';
import { ReadToolTitleInput } from './readToolTitleInput.ts';

export class ReadToolTitleHandler extends ToolTitleHandler {
  isMatch(given: ToolTitleInput) {
    return given.step.tool === 'Read';
  }

  handle(given: ToolTitleInput) {
    const input = new ReadToolTitleInput(given);
    if (!input.path) return new ToolCallTitle('Read', undefined, 'file');
    return new ToolCallTitle('Read', FilePaths.fileBasename(input.path), ReadToolTitleHandler.noteOf(input));
  }

  // What the line number in a read's note says: "(lines 10-59)" when it read a stretch
  // of the file, "(from line 10)" when it read on from a line, and nothing for the whole.
  private static noteOf({ offset, limit }: ReadToolTitleInput) {
    if (offset === undefined) return undefined;
    const first = offset || 1;
    return limit === undefined ? `(from line ${first})` : `(lines ${first}-${first + limit - 1})`;
  }
}
