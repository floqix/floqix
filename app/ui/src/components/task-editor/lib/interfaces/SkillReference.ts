import type { SkillMatch } from './SkillMatch.ts';

// A /name in a task's description that its page marks (see SkillReferences): where it
// starts and ends in the text, the name without its slash, and what it is (see SkillMatch).
export interface SkillReference extends SkillMatch {
  start: number;
  end: number;
  name: string;
}
