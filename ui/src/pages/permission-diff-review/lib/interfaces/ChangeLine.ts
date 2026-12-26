import type { LinePart } from './LinePart.ts';

// One line of a change, by its pieces in order (parts): one that's added or removed, or an
// unchanged one near those (context); the header of a hunk, which says which of the file's
// lines come next; or a line of Claude's version of a file that there was nothing to compare
// with (plain).
export interface ChangeLine {
  kind: 'add' | 'remove' | 'context' | 'hunk' | 'plain';
  parts: LinePart[];
}
