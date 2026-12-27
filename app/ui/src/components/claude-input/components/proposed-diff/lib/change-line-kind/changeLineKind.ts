import type { ElementType } from 'react';

// What kind of line of a change a line is (see ChangeLine), each a class of its own, made once in
// ChangeLineKinds: one that's added or removed, or an unchanged one near those (context); the header
// of a hunk, which says which of the file's lines come next; that the line before it has no line
// break after it, where that's what changes (note); or a line of Claude's version of a file that
// couldn't be compared with the file (plain).
//
// Each carries how ProposedDiff draws its lines: the element it draws one as (tag), its classes
// (look), and the band behind the words that changed in one Claude rewrote (wordLook).
export abstract class ChangeLineKind {
  // The classes of a line that has no + or − before it, in from its sides as far as the text there
  // starts (see ProposedDiff's INSETS).
  protected static readonly UNSIGNED = 'pr-2.5 pl-6.5';

  readonly tag: ElementType = 'div';

  // Whether the line is one of the file or of Claude's version of it, rather than a hunk's header or
  // a note.
  readonly ofTheFile: boolean = true;

  // Whether the line keeps the sign it starts with in the diff, as a hunk's header and a note do.
  readonly keepsSign: boolean = false;

  // The band behind the words that changed in a line Claude rewrote, which only an added line and a
  // removed one have.
  readonly wordLook: string = 'bg-diff-removed-word';

  // The line's classes, where the text that has no + or − before it starts inset in from its sides.
  abstract look(inset: string): string;
}
