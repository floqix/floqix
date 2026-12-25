// The pattern the files' names match, as Claude gave it.
import { ToolTitleInput } from '../toolTitleInput.ts';

export class GlobToolTitleInput extends ToolTitleInput {
  readonly pattern: unknown;

  constructor(given: ToolTitleInput) {
    super(given.step);
    this.pattern = given.value('pattern') ?? '';
  }
}
