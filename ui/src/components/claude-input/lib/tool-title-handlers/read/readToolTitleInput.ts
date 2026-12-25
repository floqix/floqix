// The file Claude reads, the line it reads on from, and how many lines it reads, where
// Claude gave them.
import { ToolTitleInput } from '../toolTitleInput.ts';

export class ReadToolTitleInput extends ToolTitleInput {
  readonly path: string | undefined;
  readonly offset: number | undefined;
  readonly limit: number | undefined;

  constructor(given: ToolTitleInput) {
    super(given.step);
    this.path = given.text('file_path');
    this.offset = ReadToolTitleInput.numberIn(given.value('offset'));
    this.limit = ReadToolTitleInput.numberIn(given.value('limit'));
  }

  private static numberIn(value: unknown) {
    return typeof value === 'number' ? value : undefined;
  }
}
