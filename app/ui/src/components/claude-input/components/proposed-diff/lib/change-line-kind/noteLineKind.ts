import { ChangeLineKind } from './changeLineKind.ts';

// That the line before it has no line break after it, where that's what changes, kept whole.
export class NoteLineKind extends ChangeLineKind {
  override readonly ofTheFile = false;
  override readonly keepsSign = true;

  override look() {
    return ChangeLineKind.UNSIGNED;
  }
}
