import type { SkillMatch } from './SkillMatch.ts';

// A /name in a task's description that its page marks (see SkillReferences): where it
// starts and ends in the text, the name without its slash, and what it is: a skill the
// task's project has (skill, with that skill), a typo of one (with the skill it's closest
// to as suggestion), or, with neither, a name written as skills' are, with - _ or :, that
// the project has no skill for.
export interface SkillReference extends SkillMatch {
  start: number;
  end: number;
  name: string;
}
