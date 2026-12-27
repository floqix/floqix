import type { ChangePatch } from './ChangePatch.ts';
import type { ShownPatch } from './ShownPatch.ts';

// The change to a file that Claude asks to make, as the chat shows it before you answer: the
// file's path, as the question names it (path), and what Claude would do to it (action): edit a
// file that's there, create one that isn't, or write one, when the app can't tell whether it's
// there.
//
// patch is the change as a unified diff's hunks, as claude reports one it has made, with three
// unchanged lines around what changes, or the first of its lines when there are more than the app
// shows (truncated). A new file has every line as added, without a hunk's header. lineCount is how
// many lines all of it has, not counting headers, and additions and deletions how many it adds and
// deletes.
//
// compared says whether the app compared Claude's version with the file. When it couldn't, patch
// is what Claude's call holds: its whole version, each line as an unchanged one, or for an edit,
// the text it replaces and what comes in its place, and additions and deletions are 0. note is what
// the lines don't say themselves: why they weren't compared, or that nothing changes, which leaves
// patch empty.
export interface ProposedChange extends ChangePatch, ShownPatch {
  path: string;
  action: 'edit' | 'create' | 'write';
  additions: number;
  deletions: number;
  note?: string;
}
