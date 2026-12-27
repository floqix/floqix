import { ChangeLines } from '../change-lines/changeLines.ts';
import type { ChangePatch } from '../interfaces/ChangePatch.ts';
import { DiffPlace } from './diffPlace.ts';

// The side panel's Changes tab, where the diff takes all the panel has left for it. The text that
// has no + or − before it starts as far in as the panel's title, a line too long for it goes on
// under itself, the box takes the focus, and the words that changed in a line Claude rewrites are
// marked.
export class PanelDiffPlace extends DiffPlace {
  readonly frame = 'flex min-h-0 flex-1 flex-col';
  readonly box = 'min-h-0 flex-1';
  readonly inset = 'px-4';
  readonly wrap = 'wrap-anywhere whitespace-pre-wrap';
  readonly focusable = true;

  override linesOf(change: ChangePatch) {
    return ChangeLines.withChangedWords(change);
  }
}
