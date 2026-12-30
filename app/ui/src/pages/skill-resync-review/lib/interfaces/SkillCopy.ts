import type { CopyState } from '../copy-state/copyState';
import type { DemoProject } from './DemoProject';
import type { SkillFile } from './SkillFile';

// One project's copy of a skill: the project, how the copy is (state), the version of the skill
// it was copied from (version) and when (syncedAt, a Date.now() time), if it ever was, and its
// files (files), where they were changed in the project.
export interface SkillCopy {
  project: DemoProject;
  state: CopyState;
  version?: number;
  syncedAt?: number;
  files?: SkillFile[];
}
