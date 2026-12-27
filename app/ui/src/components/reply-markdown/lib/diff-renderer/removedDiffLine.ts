import { DiffLineKind } from './diffLineKind.ts';

// A line the diff removes, which starts with -.
export class RemovedDiffLine extends DiffLineKind {
  readonly name = 'remove';
  readonly indicator = '-';
}
