import type { FoundSkill } from './FoundSkill.ts';

// What a search of a folder for skills found: the folder's own name (name), the skills
// in it, by name, and whether the search stopped before it had looked everywhere, as the
// folder held too many folders (stopped).
export interface SkillSearch {
  name: string;
  skills: FoundSkill[];
  stopped: boolean;
}
