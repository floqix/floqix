import { GitPullRequest } from '@mynaui/icons-react';
import { CopyButton } from '@/components/common/copy-button/CopyButton';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { ArrivalGlow } from '@/components/claude-input/components/chat-side-panel/components/artifact-list/components/ArrivalGlow';
import type { DemoPullRequest } from '../../../lib/interfaces/DemoPullRequest';

// The pull request Claude opened (pullRequest), on its card, as the app's side panel
// draws it today (see PullRequestCard): its icon, green as it's open, and its title;
// under them its number, state and when Claude opened it, its branches, and how many of
// the chat's commits are on its branch; then Open on GitHub, which in the demos only says
// what it would open (onOpen), and a button that copies its address. It lights up
// (glow) as it arrives, again at each step (step) it does.
//
// Its look, as the app's: a white card with the hairline and 10px corners, 12px in; a
// 16px icon, the title in 13px medium, the lines under it in 11px grey, the branches in
// the mono font; then the app's small grey button, with the chat's quiet copy button.
interface DemoPullRequestCardProps {
  pullRequest: DemoPullRequest;
  glow: boolean;
  step: number;
  onOpen: (address: string) => void;
}

export function DemoPullRequestCard({ pullRequest, glow, step, onOpen }: DemoPullRequestCardProps) {
  function handleOpen() {
    onOpen(pullRequest.url);
  }

  return (
    <div className="relative flex flex-col gap-3 rounded-[10px] border border-border bg-card p-3">
      {glow ? <ArrivalGlow key={step} /> : null}
      <div className="flex items-start gap-2">
        <GitPullRequest size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-success" />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p className="line-clamp-2 text-control font-medium wrap-break-word text-foreground">{pullRequest.title}</p>
          <p className="text-caption text-muted-foreground tabular-nums">
            #{pullRequest.number} · Open · {pullRequest.time}
          </p>
          <p className="truncate font-mono text-caption text-muted-foreground">
            {pullRequest.branch} → {pullRequest.base}
          </p>
          <p className="text-caption text-muted-foreground">
            {pullRequest.commits} {pullRequest.commits === 1 ? 'commit' : 'commits'}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-1 pl-6">
        <button type="button" onClick={handleOpen} className={DIALOG_BUTTONS_SMALL.secondary}>
          Open on GitHub
        </button>
        <CopyButton text={pullRequest.url} label="Copy link" />
      </div>
    </div>
  );
}
