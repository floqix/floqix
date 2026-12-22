import type { ChatLine } from './ChatLine.ts';
import type { DemoCommit } from './DemoCommit.ts';
import type { DemoPullRequest } from './DemoPullRequest.ts';

// What a demo shows at a step of the sample session: what happens at it (caption), the
// conversation up to it (chat), the commits, the oldest first, and the pull request, as
// they stand then, and what arrived or changed at it (fresh), which lights up: a commit
// by its hash, as it's made and again as it's pushed, and the pull request by its
// number, as #128.
export interface DemoSnapshot {
  caption: string;
  chat: ChatLine[];
  commits: DemoCommit[];
  pullRequest?: DemoPullRequest;
  fresh: string[];
}
