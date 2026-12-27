import { ChangeLineKind } from './changeLineKind.ts';

// A line of Claude's version of a file that couldn't be compared with the file: the file's whole
// text, which has no + or − at all, so it starts as far in as the text around it.
export class PlainLineKind extends ChangeLineKind {
  override look(inset: string) {
    return inset;
  }
}
