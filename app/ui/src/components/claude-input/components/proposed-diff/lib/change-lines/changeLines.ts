// The lines of a change that Claude asks to make, as the chat draws them (see ProposedDiff), from the
// unified diff's hunks that it comes as (see ProposedChange).
import { ChangeLineKinds } from '../change-line-kind/changeLineKinds.ts';
import type { ChangeLine } from '../interfaces/ChangeLine.ts';
import type { ChangePatch } from '../interfaces/ChangePatch.ts';
import { ChangedWords } from './changed-words/changedWords.ts';

export class ChangeLines {
  // The lines of a change.
  static of({ patch, compared }: ChangePatch): ChangeLine[] {
    return patch === '' ? [] : patch.split('\n').map((line) => ChangeLines.read(line, compared));
  }

  // The lines of a change, with the words that changed marked in those that were rewritten.
  static withChangedWords(change: ChangePatch): ChangeLine[] {
    return ChangeLines.places(ChangeLines.of(change)).flatMap(ChangedWords.marked);
  }

  // How many of lines are lines of the file or of Claude's version of it, rather than a hunk's
  // header or a note.
  static countOf(lines: ChangeLine[]) {
    return lines.filter(({ kind }) => kind.ofTheFile).length;
  }

  private static read(line: string, compared: boolean): ChangeLine {
    const kind = ChangeLineKinds.ofSign(line[0], compared);
    return { kind, text: kind.keepsSign ? line : line.slice(1) };
  }

  // lines, those of each place that changes together, and each other line by itself.
  private static places(lines: ChangeLine[]) {
    const places: ChangeLine[][] = [];
    for (const line of lines) {
      const place = places.at(-1);
      const last = place?.at(-1);
      if (place && last && ChangeLineKinds.comesAfter(line.kind, last.kind)) place.push(line);
      else places.push([line]);
    }
    return places;
  }
}
