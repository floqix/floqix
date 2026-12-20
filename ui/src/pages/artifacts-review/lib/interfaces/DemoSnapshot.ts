import type { ChatLine } from './ChatLine.ts';
import type { DemoCommit } from './DemoCommit.ts';
import type { DemoEvent } from './DemoEvent.ts';
import type { DemoPullRequest } from './DemoPullRequest.ts';

// What the demos show at a step of their session (see SampleSession.at): what happens at
// the step (caption), the conversation so far (chat), the commits Claude has made, the
// oldest first, the pull request as it stands once it's opened (pullRequest), what has
// happened to them, the oldest first (events), and the names of what arrived or changed at
// the step (fresh: a commit's short hash, #128, or an event's ID), to light up.
export interface DemoSnapshot {
  caption: string;
  chat: ChatLine[];
  commits: DemoCommit[];
  pullRequest?: DemoPullRequest;
  events: DemoEvent[];
  fresh: string[];
}
