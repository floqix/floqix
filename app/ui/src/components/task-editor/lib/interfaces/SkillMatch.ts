import type { SlashCommand } from '../../../../lib/bridge.ts';

// What a /name in a task's description is, against the skills the task's project has (see
// SkillReferences.of): a skill the project has (skill, with that skill), a typo of one (typo,
// with the skill it's closest to as suggestion), or a name written as skills' are, with - _
// or :, that the project has no skill for (unknown). SkillReference adds where it is.
export interface SkillMatch {
  status: 'skill' | 'typo' | 'unknown';
  skill?: SlashCommand;
  suggestion?: SlashCommand;
}
