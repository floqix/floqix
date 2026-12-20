import type { Skill } from './Skill.ts';

// A skill a search of a folder found, with its folder's path within the folder searched
// (within), such as website/.claude/skills/deploy-preview, and whether that path goes
// through a .claude folder, as the copies of a skill made for Claude Code do (forClaude).
export interface FoundSkill extends Skill {
  within: string;
  forClaude: boolean;
}
