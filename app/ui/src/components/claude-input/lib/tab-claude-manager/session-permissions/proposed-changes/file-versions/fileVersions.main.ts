// Runs in the main process (see the top of main.ts): what a call of Claude's that writes a file
// would make of the text the file holds now, worked out as claude does it, before it has.
import type { TextVersions } from '../TextVersions.main.ts';
import { EditedText } from './edited-text/editedText.main.ts';
import { NotebookCell } from './notebookCell.main.ts';
import type { ToolInput } from '../../../../../../../lib/interfaces/ToolInput.ts';

export class FileVersions {
  // The file's text (text) and what it would be, by what Claude called the tool with (input): the
  // whole of it for Write, and with each edit made for Edit and MultiEdit. For NotebookEdit, both
  // are the cell's alone, as the rest of a notebook stays as it is. Undefined when the call can't
  // be made on that text, such as an edit of something it doesn't hold.
  //
  // Each line break is a line feed alone in both, as claude reads them, so a file whose lines end
  // as Windows' do differs only where its text does.
  static of(input: ToolInput, text: string): TextVersions | undefined {
    const before = FileVersions.withLineFeeds(text);
    if (typeof input.content === 'string') return { before, after: FileVersions.withLineFeeds(input.content) };
    if (input.notebook_path !== undefined) return NotebookCell.versions(input, before);
    const after = EditedText.of(before, Array.isArray(input.edits) ? input.edits : [input]);
    return after === undefined ? undefined : { before, after };
  }

  private static withLineFeeds(text: string) {
    return text.replaceAll('\r\n', '\n');
  }
}
