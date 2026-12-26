import type { FileChange } from '../../../../lib/interfaces/FileChange.ts';
import type { ChangeLine } from './ChangeLine.ts';

// A change Claude asks to make in the demos. label is its name in the picker, message what
// you sent, reply what Claude wrote before it asked, and closing what it writes once the
// change is made. path is the file's, from the project's folder, and action what Claude would
// do to it: 'write' when the app can't tell whether it's there.
//
// lines are the change's, the first of them when it has more (lineCount), and additions and
// deletions how many lines all of it adds and deletes. notCompared says why they're Claude's
// whole version of the file rather than what changes in it. made is the change as the
// conversation shows it once Claude has made it.
export interface SampleChange {
  label: string;
  message: string;
  reply: string;
  closing: string;
  path: string;
  action: 'edit' | 'create' | 'write';
  lines: ChangeLine[];
  lineCount: number;
  additions: number;
  deletions: number;
  notCompared?: string;
  made: FileChange;
}
