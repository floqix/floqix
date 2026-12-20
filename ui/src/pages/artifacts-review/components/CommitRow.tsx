import { useEffect, useRef, useState } from 'react';
import { GitCommit } from '@mynaui/icons-react';
import type { DemoCommit } from '../lib/interfaces/DemoCommit';
import { ArrivalGlow } from './ArrivalGlow';
import { CommitFiles } from './CommitFiles';
import { LineCounts } from './LineCounts';
import { RowActions } from './RowActions';

// A commit's row in a list of what Claude made (commit): its icon, its title on the first
// line, and its short hash, when Claude made it and its line counts on the second, with
// the row's buttons at its end. A click opens it to show the files it changed, and closes
// it again. It lights up (glow) when it has just arrived, again at each step (step) it
// does.
//
// Where the list is tied to the conversation: it shows picked (selected) while its card in
// the conversation is, offers to show that card (onShowInChat), and scrolls into view and
// lights up each time its card asks (revealAt, when it last asked).
//
// Its look: as the sidebar's rows, 8px corners and the 4% tint while pointed at, or 7%
// while picked; a 14px grey icon, a 13px title and an 11px grey line under it.
interface CommitRowProps {
  commit: DemoCommit;
  glow: boolean;
  step: number;
  selected?: boolean;
  revealAt?: number;
  onShowInChat?: () => void;
}

export function CommitRow({ commit, glow, step, selected, revealAt, onShowInChat }: CommitRowProps) {
  const [open, setOpen] = useState(false);
  const row = useRef<HTMLDivElement>(null);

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
          <GitCommit size={14} aria-hidden="true" className="mt-[3px] shrink-0 text-muted-foreground" />
          <span className="flex min-w-0 flex-col">
            <span className="truncate text-control text-foreground">{commit.title}</span>
            <span className="flex items-center gap-1.5 text-caption text-muted-foreground">
              <span className="font-mono">{commit.sha}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{commit.time}</span>
              <LineCounts additions={commit.additions} deletions={commit.deletions} />
            </span>
          </span>
        </button>
        <div className="py-1.5 pr-1.5">
          <RowActions copyLabel="Copy hash" onShowInChat={onShowInChat} />
        </div>
      </div>
      {open ? (
        <div className="pr-3 pb-2 pl-[34px]">
          <CommitFiles files={commit.files} />
        </div>
      ) : null}
    </div>
  );
}
