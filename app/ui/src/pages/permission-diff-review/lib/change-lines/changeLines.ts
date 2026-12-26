import type { ChangeLine } from '../interfaces/ChangeLine.ts';
import { ChangedWords } from './changed-words/changedWords.ts';

// The lines of a change, from a unified diff's hunks or from a file's text.
export class ChangeLines {
  // The lines of patch, hunks as the app keeps them (see FileChange), each without the
  // indicator it starts with, and with the words that changed marked where lines were removed
  // and others added in their place.
  static ofPatch(patch: string): ChangeLine[] {
    const lines: ChangeLine[] = [];
    let removed: string[] = [];
    let added: string[] = [];

    // Adds the lines removed and added in one place, once the next line is neither.
    const addChange = () => {
      const parts = ChangedWords.mark(removed, added);
      lines.push(...parts.removed.map((each) => ({ kind: 'remove' as const, parts: each })), ...parts.added.map((each) => ({ kind: 'add' as const, parts: each })));
      removed = [];
      added = [];
    };

    for (const line of ChangeLines.split(patch)) {
      if (line.startsWith('+')) added.push(line.slice(1));
      else if (line.startsWith('-')) removed.push(line.slice(1));
      else {
        addChange();
        const hunk = line.startsWith('@@');
        lines.push({ kind: hunk ? 'hunk' : 'context', parts: ChangedWords.whole(hunk ? line : line.slice(1)) });
      }
    }
    addChange();
    return lines;
  }

  // The lines of a file that isn't there yet, all of them added.
  static ofNewFile(text: string): ChangeLine[] {
    return ChangeLines.split(text).map((line) => ({ kind: 'add', parts: ChangedWords.whole(line) }));
  }

  // The lines of Claude's version of a file, with nothing to compare them with.
  static ofVersion(text: string): ChangeLine[] {
    return ChangeLines.split(text).map((line) => ({ kind: 'plain', parts: ChangedWords.whole(line) }));
  }

  // How many of lines are of a kind.
  static count(lines: ChangeLine[], kind: ChangeLine['kind']) {
    return lines.filter((line) => line.kind === kind).length;
  }

  // text's lines, without the line break it ends in. A sample's own may be Windows', as git
  // checks files out with them there.
  static split(text: string) {
    return text.replace(/\r?\n$/, '').split(/\r?\n/);
  }
}
