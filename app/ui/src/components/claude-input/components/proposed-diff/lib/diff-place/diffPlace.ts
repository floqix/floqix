import { ChangeLines } from '../change-lines/changeLines.ts';
import type { ChangeLine } from '../interfaces/ChangeLine.ts';
import type { ChangePatch } from '../interfaces/ChangePatch.ts';

// Where ProposedDiff shows a change: in a box of its own in the permission prompt
// (PromptDiffPlace), or in all that the side panel has left for it (PanelDiffPlace). Each carries
// what's its own there: the classes of what holds the diff (frame), of the box that scrolls (box),
// of how far in from its sides the text that has no + or − before it starts (inset), and of how a
// line too long for it goes on (wrap); whether the box takes the focus (focusable); and which lines
// it shows (linesOf).
export abstract class DiffPlace {
  abstract readonly frame: string;
  abstract readonly box: string;
  abstract readonly inset: string;
  abstract readonly wrap: string;
  abstract readonly focusable: boolean;

  // The lines of the change, as they're shown there.
  linesOf(change: ChangePatch): ChangeLine[] {
    return ChangeLines.of(change);
  }
}
