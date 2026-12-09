import type { Skill } from './Skill.ts';

// A skill a search of a folder found, with its folder's path within the folder searched
// (within), such as website/.claude/skills/deploy-preview.
export interface FoundSkill extends Skill {
  within: string;
}
