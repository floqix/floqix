import type { DemoHost } from './DemoHost';
import type { SkillCopy } from './SkillCopy';

// The copies of a skill on one host, for the map, which draws them together.
export interface HostCopies {
  host: DemoHost;
  copies: SkillCopy[];
}
