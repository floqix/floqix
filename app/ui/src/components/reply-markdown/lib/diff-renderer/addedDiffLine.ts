import { DiffLineKind } from './diffLineKind.ts';

// A line the diff adds, which starts with +.
export class AddedDiffLine extends DiffLineKind {
  readonly name = 'add';
  readonly indicator = '+';
}
