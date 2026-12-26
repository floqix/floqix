import { SlashMatches } from '@/components/claude-input/components/text-box/lib/slashMatches';
import type { DemoSkillLibrary } from './demoSkillLibrary';
import type { SkillCompletion } from './interfaces/SkillCompletion';

// What the skill menu shows for query, the name typed after a slash, matched as the chat's
// slash menu matches (see SlashMatches), with the row the arrows last picked (pickedName)
// if it still matches. Undefined when the menu has nothing to show, as after /health,
// which no skill's name starts with, so typing a path or a word doesn't keep it open.
export class SkillCompletions {
  static of(library: DemoSkillLibrary, query: string, pickedName: string | undefined): SkillCompletion | undefined {
    const skills = library.skills();
    if (skills === 'loading' || skills === 'unreadable') {
      if (query !== '') return undefined;
      return { matches: [], picked: undefined, loading: skills === 'loading', unreadable: skills === 'unreadable' ? library.unreadableNote() : undefined };
    }
    const matches = SlashMatches.of(skills, query).filter((match) => match.tier < 2 || query.length >= 3);
    if (matches.length === 0) return undefined;
    const picked = matches.find((match) => match.command.name === pickedName) ?? SlashMatches.picked(matches, query);
    return { matches, picked, loading: false, unreadable: undefined };
  }
}
