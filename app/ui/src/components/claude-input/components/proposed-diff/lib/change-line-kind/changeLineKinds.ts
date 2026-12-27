import { AddedLineKind } from './addedLineKind.ts';
import type { ChangeLineKind } from './changeLineKind.ts';
import { ContextLineKind } from './contextLineKind.ts';
import { HunkLineKind } from './hunkLineKind.ts';
import { NoteLineKind } from './noteLineKind.ts';
import { PlainLineKind } from './plainLineKind.ts';
import { RemovedLineKind } from './removedLineKind.ts';

// The one of each kind of line of a change (see ChangeLineKind), which lines are compared with, and
// what each sign a line can start with in a unified diff says of it.
export class ChangeLineKinds {
  static readonly ADDED = new AddedLineKind();
  static readonly REMOVED = new RemovedLineKind();
  static readonly CONTEXT = new ContextLineKind();
  static readonly HUNK = new HunkLineKind();
  static readonly NOTE = new NoteLineKind();
  static readonly PLAIN = new PlainLineKind();

  // What each sign that a line can start with says of it. Any other is an unchanged one's space.
  private static readonly BY_SIGN = new Map<string, ChangeLineKind>([
    ['+', ChangeLineKinds.ADDED],
    ['-', ChangeLineKinds.REMOVED],
    ['@', ChangeLineKinds.HUNK],
    ['\\', ChangeLineKinds.NOTE],
  ]);

  // The kinds of line that each kind comes after in one place of a change: the lines taken out
  // there, then those put in, either of which may have no line break after its last.
  private static readonly COMES_AFTER = new Map<ChangeLineKind, ChangeLineKind[]>([
    [ChangeLineKinds.REMOVED, [ChangeLineKinds.REMOVED]],
    [ChangeLineKinds.ADDED, [ChangeLineKinds.REMOVED, ChangeLineKinds.NOTE, ChangeLineKinds.ADDED]],
    [ChangeLineKinds.NOTE, [ChangeLineKinds.REMOVED, ChangeLineKinds.ADDED]],
  ]);

  // The kind of a line that starts with sign, in a change that was compared with the file
  // (compared), or else a line of Claude's version of it.
  static ofSign(sign: string, compared: boolean) {
    return ChangeLineKinds.BY_SIGN.get(sign) ?? (compared ? ChangeLineKinds.CONTEXT : ChangeLineKinds.PLAIN);
  }

  // Whether a line of the kind next goes in the same place of a change as one of the kind before it.
  static comesAfter(next: ChangeLineKind, before: ChangeLineKind) {
    return ChangeLineKinds.COMES_AFTER.get(next)?.includes(before) ?? false;
  }
}
