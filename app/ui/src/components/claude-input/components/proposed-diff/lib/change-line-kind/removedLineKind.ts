import type { ElementType } from 'react';
import { ChangeLineKind } from './changeLineKind.ts';

// A line that's removed, on a faint red band after a red − in a 16px column, which the lines around
// it leave empty, and which a line that wraps goes on after. It's a del element, so a screen reader
// can tell it from the lines around it.
export class RemovedLineKind extends ChangeLineKind {
  override readonly tag: ElementType = 'del';

  override look() {
    return "relative bg-diff-removed pr-2.5 pl-6.5 no-underline before:absolute before:left-2.5 before:w-4 before:text-center before:text-destructive before:content-['-']";
  }
}
