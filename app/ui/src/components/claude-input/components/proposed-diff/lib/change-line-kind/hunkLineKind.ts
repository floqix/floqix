import { ChangeLineKind } from './changeLineKind.ts';

// The header of a hunk, which says which of the file's lines come next, kept whole.
export class HunkLineKind extends ChangeLineKind {
  override readonly ofTheFile = false;
  override readonly keepsSign = true;

  override look() {
    return ChangeLineKind.UNSIGNED;
  }
}
