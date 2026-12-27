// The lines of a change that Claude asks to make, as the chat draws them (see ProposedDiff), from the
// unified diff's hunks that it comes as (see ProposedChange).
import type { ProposedChange } from '../../../../../../lib/bridge.ts';
import type { ChangeLine } from '../interfaces/ChangeLine.ts';
import { ChangedWords } from './changed-words/changedWords.ts';

export class ChangeLines {
  // What each sign that a line can start with says of it. Any other is an unchanged one's space.
  private static readonly KINDS = new Map<string, ChangeLine['kind']>([
    ['+', 'add'],
    ['-', 'remove'],
    ['@', 'hunk'],
    ['\\', 'note'],
  ]);

  // The kinds of line that each kind comes after in one place of a change: the lines taken out
  // there, then those put in, either of which may have no line break after its last.
  private static readonly COMES_AFTER: Partial<Record<ChangeLine['kind'], ChangeLine['kind'][]>> = {
    remove: ['remove'],
    add: ['remove', 'note', 'add'],
    note: ['remove', 'add'],
  };

  // The lines of a change.
  static of({ patch, compared }: Pick<ProposedChange, 'patch' | 'compared'>): ChangeLine[] {
    return patch === '' ? [] : patch.split('\n').map((line) => ChangeLines.read(line, compared));
  }

  // The lines of a change, with the words that changed marked in those that were rewritten.
  static withChangedWords(change: Pick<ProposedChange, 'patch' | 'compared'>): ChangeLine[] {
    return ChangeLines.places(ChangeLines.of(change)).flatMap(ChangedWords.marked);
  }

  // How many of lines are lines of the file or of Claude's version of it, rather than a hunk's
  // header or a note.
  static countOf(lines: ChangeLine[]) {
    return lines.filter(({ kind }) => kind !== 'hunk' && kind !== 'note').length;
  }

  private static read(line: string, compared: boolean): ChangeLine {
    const kind = ChangeLines.KINDS.get(line[0]) ?? (compared ? 'context' : 'plain');
    return { kind, text: kind === 'hunk' || kind === 'note' ? line : line.slice(1) };
  }

  // lines, those of each place that changes together, and each other line by itself.
  private static places(lines: ChangeLine[]) {
    const places: ChangeLine[][] = [];
    for (const line of lines) {
      const place = places.at(-1);
      const last = place?.at(-1);
      if (place && last && ChangeLines.COMES_AFTER[line.kind]?.includes(last.kind)) place.push(line);
      else places.push([line]);
    }
    return places;
  }
}
