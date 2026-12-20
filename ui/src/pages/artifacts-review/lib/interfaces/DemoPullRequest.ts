import type { DemoChecks } from './DemoChecks.ts';

// The pull request Claude opened in the demos' session (see SampleSession), as it stands
// at a step: its number, which also names it among what Claude made (as #128), its title,
// its address (url), the branch it merges from (branch) and into (base), whether it's
// open, a draft, merged or closed (state), how its checks stand, how many commits it holds
// and how many lines they add and take away in all, and when Claude opened it (time) and
// it was merged (mergedTime).
export interface DemoPullRequest {
  number: number;
  title: string;
  url: string;
  branch: string;
  base: string;
  state: 'open' | 'draft' | 'merged' | 'closed';
  checks: DemoChecks;
  commits: number;
  additions: number;
  deletions: number;
  time: string;
  mergedTime?: string;
}
