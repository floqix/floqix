import type { SampleChange } from '../../../permission-diff-review/lib/interfaces/SampleChange.ts';
import { ChangeLines } from '../../../permission-diff-review/lib/change-lines/changeLines.ts';
import guide from './samples/guide.diff?raw';
import recipeCardStyle from './samples/recipe-card-style.diff?raw';
import recipeCard from './samples/recipe-card.diff?raw';

// The three changes Claude asks to make in each demo, one after another, as it builds a recipe
// card for Larder, a made-up project, from the mockup open in the side panel.
export class AskedChanges {
  // What you sent, and what Claude says once it has made all three.
  static readonly MESSAGE = 'Build it as in the mockup.';
  static readonly CLOSING = "The card shows how long a recipe takes, large in a list and small in the week's plan, and I've committed it.";

  // In the order Claude asks, each with what it writes before.
  static readonly ALL: SampleChange[] = [
    AskedChanges.edit('apps/web/src/RecipeCard.tsx', "I'll start with the card itself, which doesn't show the time yet.", recipeCard),
    AskedChanges.edit('apps/web/src/recipeCard.css', 'Now its style, with the row of facts under the name and the small size.', recipeCardStyle),
    AskedChanges.edit('guide/recipes.md', 'Last, the guide, which says what a card shows.', guide),
  ];

  // A change to the file at path, by its diff (patch), with what Claude writes before it asks
  // (reply).
  private static edit(path: string, reply: string, patch: string): SampleChange {
    const lines = ChangeLines.ofPatch(patch);
    const additions = ChangeLines.count(lines, 'add');
    const deletions = ChangeLines.count(lines, 'remove');
    return {
      label: path,
      message: AskedChanges.MESSAGE,
      reply,
      closing: AskedChanges.CLOSING,
      path,
      action: 'edit',
      lines,
      lineCount: lines.length,
      additions,
      deletions,
      made: { path, added: false, additions, deletions, patch: ChangeLines.split(patch).join('\n'), patchCut: false },
    };
  }
}
