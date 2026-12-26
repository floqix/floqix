// What Claude searches for, as it gave it, and where: a folder, files whose names match, or
// files of a type.
import { ToolTitleInput } from '../toolTitleInput.ts';

export class GrepToolTitleInput extends ToolTitleInput {
  readonly pattern: unknown;
  readonly path: string | undefined;
  readonly glob: string | undefined;
  readonly type: string | undefined;

  constructor(given: ToolTitleInput) {
    super(given.step);
    this.pattern = given.value('pattern') ?? '';
    this.path = given.text('path');
    this.glob = given.text('glob');
    this.type = given.text('type');
  }
}
