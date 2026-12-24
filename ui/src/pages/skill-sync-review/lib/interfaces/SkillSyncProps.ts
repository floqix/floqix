import type { DemoSync } from '../demoSync.ts';
import type { DemoSkill } from './DemoSkill.ts';

// What each option's component at the end of a skill's row takes: the skill, and the
// demo's syncs, which say where it's synced.
export interface SkillSyncProps {
  sync: DemoSync;
  skill: DemoSkill;
}
