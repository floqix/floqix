import type { ChangeLineKind } from '../change-line-kind/changeLineKind.ts';
import type { LinePart } from './LinePart.ts';

// One line of a change that Claude asks to make, without the sign it starts with in a unified diff
// (text), of its kind (see ChangeLineKind).
//
// parts are its pieces, in order, when it's a line that was rewritten, for the words that changed to
// be marked.
export interface ChangeLine {
  kind: ChangeLineKind;
  text: string;
  parts?: LinePart[];
}
