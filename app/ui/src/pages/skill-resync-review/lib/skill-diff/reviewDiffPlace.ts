import { ChangeLines } from '@/components/claude-input/components/proposed-diff/lib/change-lines/changeLines';
import { DiffPlace } from '@/components/claude-input/components/proposed-diff/lib/diff-place/diffPlace';
import type { ChangePatch } from '@/components/claude-input/components/proposed-diff/lib/interfaces/ChangePatch';

// Where a demo shows a file's change with ProposedDiff: under the file's name, as tall as it is,
// with long lines going on under themselves and the words that changed marked.
export class ReviewDiffPlace extends DiffPlace {
  static readonly ONLY: DiffPlace = new ReviewDiffPlace();

  readonly frame = '';
  readonly box = '';
  readonly inset = 'px-3';
  readonly wrap = 'wrap-anywhere whitespace-pre-wrap';
  readonly focusable = false;

  override linesOf(change: ChangePatch) {
    return ChangeLines.withChangedWords(change);
  }
}
