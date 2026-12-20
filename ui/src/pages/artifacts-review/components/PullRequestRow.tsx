import { useEffect, useRef, useState } from 'react';
import type { DemoPullRequest } from '../lib/interfaces/DemoPullRequest';
import { ArrivalGlow } from './ArrivalGlow';
import { ChecksStatus } from './ChecksStatus';
import { LineCounts } from './LineCounts';
import { PullRequestMark } from './PullRequestMark';
import { RowActions } from './RowActions';

// The pull request's row in a list of what Claude made (pullRequest): its icon in the
// colour of its state, its title on the first line, and its number, state and checks on
// the second, with the row's buttons at its end. A click opens it to show its branches,
// its commits and their line counts, and when it was opened and merged. It lights up
// (glow) as it arrives and as it changes, again at each step (step) it does.
//
// Where the list is tied to the conversation: it shows picked (selected) while its card in
// the conversation is, offers to show that card (onShowInChat), and scrolls into view and
// lights up each time its card asks (revealAt, when it last asked).
//
// Its look: as a commit's row (see CommitRow), the title in medium.
interface PullRequestRowProps {
  pullRequest: DemoPullRequest;
  glow: boolean;
  step: number;
  selected?: boolean;
  revealAt?: number;
  onShowInChat?: () => void;
}

export function PullRequestRow({ pullRequest, glow, step, selected, revealAt, onShowInChat }: PullRequestRowProps) {
  const [open, setOpen] = useState(false);
  const row = useRef<HTMLDivElement>(null);
  const state = { open: 'Open', draft: 'Draft', merged: 'Merged', closed: 'Closed' }[pullRequest.state];

  useEffect(() => {
    if (revealAt) row.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [revealAt]);

  function handleClick() {
    setOpen((now) => !now);
  }

  return (
    <div
      ref={row}
      className={[
        'group/artifact relative flex flex-col rounded-lg',
        selected
          ? 'bg-interactive-active'
          : 'has-[:focus-visible]:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover',
      ].join(' ')}
    >
      {glow ? <ArrivalGlow key={step} /> : null}
      {revealAt ? <ArrivalGlow key={revealAt} /> : null}
      <div className="flex items-start">
        <button
          type="button"
          aria-expanded={open}
          onClick={handleClick}
          className="flex min-w-0 flex-1 cursor-pointer items-start gap-2.5 py-2 pl-2 text-left outline-none"
        >
          <span className="mt-[3px]">
            <PullRequestMark state={pullRequest.state} />
          </span>
          <span className="flex min-w-0 flex-col">
            <span className="truncate text-control font-medium text-foreground">{pullRequest.title}</span>
            <span className="flex min-w-0 items-center gap-1.5 text-caption text-muted-foreground">
              <span className="shrink-0 tabular-nums">#{pullRequest.number}</span>
              <span aria-hidden="true">·</span>
              <span className="shrink-0">{state}</span>
              <span aria-hidden="true">·</span>
              <ChecksStatus checks={pullRequest.checks} compact />
            </span>
          </span>
        </button>
        <div className="py-1.5 pr-1.5">
          <RowActions copyLabel="Copy link" onShowInChat={onShowInChat} />
        </div>
      </div>
      {open ? (
        <div className="flex flex-col gap-0.5 pr-3 pb-2 pl-[34px] text-caption text-muted-foreground">
          <span className="truncate font-mono">
            {pullRequest.branch} → {pullRequest.base}
          </span>
          <span className="flex items-center gap-1.5">
            {pullRequest.commits} commits
            <LineCounts additions={pullRequest.additions} deletions={pullRequest.deletions} />
          </span>
          <span className="tabular-nums">
            Opened at {pullRequest.time}
            {pullRequest.mergedTime ? `, merged at ${pullRequest.mergedTime}` : ''}
          </span>
        </div>
      ) : null}
    </div>
  );
}
