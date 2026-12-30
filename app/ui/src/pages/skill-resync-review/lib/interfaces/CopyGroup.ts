import type { SkillCopy } from './SkillCopy';

// Projects whose copies are alike, on the timeline of a skill's versions: those with one version of
// it, or those that have none of its versions. It has an ID, a title, a line that says more, and the
// copies in it, and whether it's the version the skill is at now (current).
export interface CopyGroup {
  id: string;
  title: string;
  line: string;
  copies: SkillCopy[];
  current: boolean;
}
