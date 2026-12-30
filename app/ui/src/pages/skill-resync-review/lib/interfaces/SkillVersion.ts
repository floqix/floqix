import type { SkillFile } from './SkillFile';

// A skill as it was from one change to the next: which version it is, counting up from 1, when
// it was changed to this (a Date.now() time), and its files.
export interface SkillVersion {
  number: number;
  changedAt: number;
  files: SkillFile[];
}
