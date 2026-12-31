import type { CustomizationsState } from '@/components/task-editor/lib/customizations-state/customizationsState';
import { LoadingCustomizations } from '@/components/task-editor/lib/customizations-state/loadingCustomizations';
import { ReadCustomizations } from '@/components/task-editor/lib/customizations-state/readCustomizations';
import { UnreadableCustomizations } from '@/components/task-editor/lib/customizations-state/unreadableCustomizations';
import { SlashMatches } from '@/lib/slashMatches';
import type { SkillCompletion } from './interfaces/SkillCompletion';

// What a task's skill menu shows for query, the name typed after a slash, among skills,
// matched as the chat's slash menu matches (see SlashMatches), with the row the arrows
// last picked (pickedName) if it still matches. Undefined when the menu has nothing to
// show, as after /health, which no skill's name starts with, so typing a path or a word
// doesn't keep it open. A match only inside a name or description waits for three letters,
// so it doesn't open the menu for a word's first letter.
export class SkillCompletions {
  private static readonly INSIDE_AFTER = 3;

  static of(skills: CustomizationsState, query: string, pickedName?: string) {
    if (!(skills instanceof ReadCustomizations)) {
      const unknown: SkillCompletion = { matches: [], loading: skills instanceof LoadingCustomizations, unreadable: skills instanceof UnreadableCustomizations };
      return query === '' ? unknown : undefined;
    }
    const matches = SlashMatches.of(skills.skills(), query).filter((match) => match.tier < 2 || query.length >= SkillCompletions.INSIDE_AFTER);
    if (matches.length === 0) return undefined;
    const picked = matches.find((match) => match.command.name === pickedName) ?? SlashMatches.picked(matches, query);
    const completion: SkillCompletion = { matches, picked, loading: false, unreadable: false };
    return completion;
  }
}
