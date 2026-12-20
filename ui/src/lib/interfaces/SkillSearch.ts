import type { FoundSkill } from './FoundSkill.ts';

// What a search of a folder for skills found: the folder's own name (name); the skills
// in it, by name, each name's copies for Claude Code first; how many skill folders it
// left out as made for other tools (leftOutForOtherTools) or as tests' data
// (leftOutAsTests); and whether the search stopped before it had looked everywhere, as
// the folder held too many folders (stopped).
export interface SkillSearch {
  name: string;
  skills: FoundSkill[];
  leftOutForOtherTools: number;
  leftOutAsTests: number;
  stopped: boolean;
}
