import type { FileChange } from '../../../../lib/interfaces/FileChange.ts';
import { ChangeLines } from '../change-lines/changeLines.ts';
import type { SampleChange } from '../interfaces/SampleChange.ts';
import { SampleRecipes } from './sampleRecipes.ts';
import leftovers from './samples/leftovers.md?raw';
import projectNotesPatch from './samples/project-notes.diff?raw';
import projectNotes from './samples/project-notes.md?raw';
import shoppingListPatch from './samples/shopping-list.diff?raw';

// The changes Claude asks to make in the demos, all to Larder, a made-up project: one for each
// kind that a design has to hold.
export class SampleChanges {
  // The most lines of a change that a demo shows, as the app would.
  private static readonly MOST_LINES = 5000;

  // How much of a change the conversation shows once it's made, as the app keeps it now (see
  // WriteDiff.MAX_PATCH), in characters.
  private static readonly MAX_PATCH = 16 * 1024;

  // In the picker's order.
  static readonly ALL: SampleChange[] = [
    SampleChanges.edited(
      {
        label: 'Long lines',
        message: 'Move web/ and api/ into a new apps/ folder, and fix the notes that name them.',
        reply: "Both folders are in `apps/` now. `CLAUDE.md` still names them where they were, so I'll fix that next.",
        closing: '`CLAUDE.md` names both folders where they are now.',
        path: 'CLAUDE.md',
      },
      projectNotesPatch,
    ),
    SampleChanges.edited(
      {
        label: 'Small edit',
        message: 'When two recipes need flour, the shopping list has too little of it.',
        reply: "The list keeps only the last recipe's amount of each ingredient, rather than adding them up. It also takes Flour and flour for two things.",
        closing: "The shopping list adds up each ingredient now, however it's written.",
        path: 'apps/web/src/shoppingList.ts',
      },
      shoppingListPatch,
    ),
    SampleChanges.created(
      {
        label: 'New file',
        message: 'Write a page of the guide about planning meals from leftovers.',
        reply: "I've read the other pages, so this one has the same parts as they do.",
        closing: 'The page is in the guide, at `guide/leftovers.md`.',
        path: 'guide/leftovers.md',
      },
      leftovers,
    ),
    SampleChanges.edited(
      {
        label: 'Very long',
        message: 'Call it cookingMinutes rather than minutes, in the code and in the sample recipes.',
        reply: "The code has the new name. All 916 sample recipes have the old one, so I'll replace it everywhere in the file with one edit.",
        closing: 'All 916 recipes have the new name.',
        path: 'recipes/sample.json',
      },
      SampleRecipes.renamePatch(),
    ),
    SampleChanges.notCompared(
      {
        label: "Can't compare",
        message: 'Move web/ and api/ into a new apps/ folder, and fix the notes that name them.',
        reply: "Both folders are in `apps/` now. `CLAUDE.md` still names them where they were, so I'll fix that next.",
        closing: '`CLAUDE.md` names both folders where they are now.',
        path: 'CLAUDE.md',
      },
      projectNotes,
      projectNotesPatch,
      "The app couldn't read CLAUDE.md on build-box to compare, so this is Claude's whole version of the file, not only what changes.",
    ),
  ];

  // A change to a file that's there, by its diff (patch).
  private static edited(words: Pick<SampleChange, 'label' | 'message' | 'reply' | 'closing' | 'path'>, patch: string): SampleChange {
    const lines = ChangeLines.ofPatch(patch);
    const made = SampleChanges.madeOf(words.path, patch, false);
    return { ...words, action: 'edit', ...SampleChanges.shown(lines), additions: made.additions, deletions: made.deletions, made };
  }

  // A file that isn't there yet, by its text.
  private static created(words: Pick<SampleChange, 'label' | 'message' | 'reply' | 'closing' | 'path'>, text: string): SampleChange {
    const lines = ChangeLines.ofNewFile(text);
    const patch = ChangeLines.split(text)
      .map((line) => `+${line}`)
      .join('\n');
    const made = SampleChanges.madeOf(words.path, patch, true);
    return { ...words, action: 'create', ...SampleChanges.shown(lines), additions: made.additions, deletions: 0, made };
  }

  // A file the app couldn't read, for the reason in why, by Claude's version of it (text). What
  // it changed (patch) is known only once it's made, as claude then says.
  private static notCompared(words: Pick<SampleChange, 'label' | 'message' | 'reply' | 'closing' | 'path'>, text: string, patch: string, why: string): SampleChange {
    const lines = ChangeLines.ofVersion(text);
    return { ...words, action: 'write', ...SampleChanges.shown(lines), additions: 0, deletions: 0, notCompared: why, made: SampleChanges.madeOf(words.path, patch, false) };
  }

  // What a demo shows of a change's lines, and how many there are.
  private static shown(lines: SampleChange['lines']): Pick<SampleChange, 'lines' | 'lineCount'> {
    return { lines: lines.slice(0, SampleChanges.MOST_LINES), lineCount: lines.length };
  }

  // The change as the conversation has it once it's made.
  private static madeOf(path: string, patch: string, added: boolean): FileChange {
    const lines = ChangeLines.ofPatch(patch);
    return {
      path,
      added,
      additions: ChangeLines.count(lines, 'add'),
      deletions: ChangeLines.count(lines, 'remove'),
      patch: patch.trimEnd().slice(0, SampleChanges.MAX_PATCH),
      patchCut: patch.length > SampleChanges.MAX_PATCH,
    };
  }
}
