import { DiffLineKind } from './diffLineKind.ts';

// Any other line of a diff, such as an unchanged one, a hunk's @@ line, or a line git diff
// prints about a file. It has no indicator, and an unchanged line is drawn without the
// space that starts it, so it lines up with the changed lines.
export class ContextDiffLine extends DiffLineKind {
  readonly name = 'context';
  readonly indicator = ' ';

  text(line: string) {
    return line.startsWith(' ') ? line.slice(1) : line;
  }
}
