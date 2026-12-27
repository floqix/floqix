import type { ElementType } from 'react';
import { ChangeLineKind } from './changeLineKind.ts';

// A line that's added, on a faint green band after a green + in a 16px column, which the lines
// around it leave empty, and which a line that wraps goes on after. It's an ins element, so a screen
// reader can tell it from the lines around it.
export class AddedLineKind extends ChangeLineKind {
  override readonly tag: ElementType = 'ins';
  override readonly wordLook = 'bg-diff-added-word';

  override look() {
    return "relative bg-diff-added pr-2.5 pl-6.5 no-underline before:absolute before:left-2.5 before:w-4 before:text-center before:text-success before:content-['+']";
  }
}
