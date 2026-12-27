import type { SlashCommand } from '../../../../lib/bridge.ts';

// What a /name in a task's description is (see SkillReferences): a skill the task's
// project has (skill), a typo of one (suggestion, the skill it's closest to), or, with
// neither, a name written as skills' are, with - _ or :, that the project has no skill for.
export interface SkillMatch {
  skill?: SlashCommand;
  suggestion?: SlashCommand;
}
