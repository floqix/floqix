import { ChangeLineKind } from './changeLineKind.ts';

// An unchanged line near those that change.
export class ContextLineKind extends ChangeLineKind {
  override look() {
    return ChangeLineKind.UNSIGNED;
  }
}
