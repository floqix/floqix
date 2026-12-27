import type { LinePart } from './LinePart.ts';

// One line of a change that Claude asks to make, without the sign it starts with in a unified diff
// (text). It's one that's added or removed, or an unchanged one near those (context); the header of
// a hunk, which says which of the file's lines come next (hunk); that the line before it has no line
// break after it, where that's what changes (note); or a line of Claude's version of a file that
// couldn't be compared with the file (plain).
//
// parts are its pieces, in order, when it's a line that was rewritten, for the words that changed to
// be marked.
export interface ChangeLine {
  kind: 'add' | 'remove' | 'context' | 'hunk' | 'note' | 'plain';
  text: string;
  parts?: LinePart[];
}
