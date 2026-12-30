import type { SkillVersion } from './SkillVersion';

// A skill in the demos: its name, what it's for, and its versions, the one it's at now first.
export interface DemoSkill {
  name: string;
  description: string;
  versions: SkillVersion[];
}
