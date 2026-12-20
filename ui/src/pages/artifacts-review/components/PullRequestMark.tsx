import { GitMerge, GitPullRequest } from '@mynaui/icons-react';
import type { DemoPullRequest } from '../lib/interfaces/DemoPullRequest';

// The colour of each state, as GitHub colours a pull request's icon: green while it's
// open, grey while it's a draft, purple once it's merged and red once it's closed.
const COLOURS: Record<DemoPullRequest['state'], string> = {
  open: 'text-success',
  draft: 'text-muted-foreground',
  merged: 'text-merged',
  closed: 'text-destructive',
};

// A pull request's icon in the colour of its state (state), as GitHub draws it: the pull
// request's icon, or the merge's once it's merged, at 14px, or 16px when large. The colour
// is on the icon alone, as the state's name beside it says the same in words. Screen
// readers skip it.
interface PullRequestMarkProps {
  state: DemoPullRequest['state'];
  large?: boolean;
}

export function PullRequestMark({ state, large }: PullRequestMarkProps) {
  const Icon = state === 'merged' ? GitMerge : GitPullRequest;
  return <Icon size={large ? 16 : 14} aria-hidden="true" className={`shrink-0 ${COLOURS[state]}`} />;
}
