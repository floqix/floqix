import { GitPullRequest } from '@mynaui/icons-react';
import { ArrivalGlow } from '@/components/common/ArrivalGlow';
import { CopyButton } from '@/components/common/copy-button/CopyButton';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { ChatTime } from '@/components/claude-input/lib/chatTime';
import type { PullRequestArtifact } from '@/lib/bridge';

// Where the pull request is, by its address (url): on GitHub, or elsewhere, such as on
// GitLab, for what its button says. An address that isn't one is elsewhere.
function isOnGitHub(url: string) {
  try {
    return new URL(url).hostname === 'github.com';
  } catch {
    return false;
  }
}

// A pull request Claude opened in the chat (pullRequest, as it reported it, with when), on
// a card of its own: its icon, green while it's open and grey while it's a draft, as
// GitHub colours it, and its title, or its address when Claude gave none. Under them, its
// number, whether it's open or a draft, and when Claude opened it, as the chat writes a
// time (see ChatTime); the branch it merges from and into, as far as Claude said; and how
// many of the commits Claude made in the chat are on that branch (commits), when any are.
// Then Open on GitHub, or Open in browser for one elsewhere, which opens it in your
// browser, and a button that copies its address. It lights up as it arrives (arrived; see
// ArrivalGlow).
//
// Its look: a white card with the hairline and 10px corners, 12px in, as a design
// review's cards; a 16px icon, the title in 13px medium, wrapping onto a second line
// rather than cut short, the lines under it in 11px grey, the branches in the mono font;
// then the app's small grey button, with the chat's quiet copy button beside it.
interface PullRequestCardProps {
  pullRequest: PullRequestArtifact & { reportedAt: number };
  commits: number;
  arrived: boolean;
}

export function PullRequestCard({ pullRequest, commits, arrived }: PullRequestCardProps) {
  const facts = [
    pullRequest.number === undefined ? '' : `#${pullRequest.number}`,
    pullRequest.draft ? 'Draft' : 'Open',
    ChatTime.format(pullRequest.reportedAt),
  ].filter(Boolean);
  const branches = [pullRequest.branch, pullRequest.base].filter(Boolean).join(' → ');

  return (
    <div className="relative flex flex-col gap-3 rounded-[10px] border border-border bg-card p-3">
      {arrived ? <ArrivalGlow /> : null}
      <div className="flex items-start gap-2">
        <GitPullRequest
          size={16}
          aria-hidden="true"
          className={`mt-0.5 shrink-0 ${pullRequest.draft ? 'text-muted-foreground' : 'text-success'}`}
        />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p className="line-clamp-2 text-control font-medium wrap-break-word text-foreground">{pullRequest.title ?? pullRequest.url}</p>
          <p className="text-caption text-muted-foreground tabular-nums">{facts.join(' · ')}</p>
          {branches ? <p className="truncate font-mono text-caption text-muted-foreground">{branches}</p> : null}
          {commits > 0 ? (
            <p className="text-caption text-muted-foreground">
              {commits} {commits === 1 ? 'commit' : 'commits'}
            </p>
          ) : null}
        </div>
      </div>
      <div className="flex items-center gap-1 pl-6">
        <a href={pullRequest.url} target="_blank" rel="noreferrer" className={DIALOG_BUTTONS_SMALL.secondary}>
          {isOnGitHub(pullRequest.url) ? 'Open on GitHub' : 'Open in browser'}
        </a>
        <CopyButton text={pullRequest.url} label="Copy link" />
      </div>
    </div>
  );
}
