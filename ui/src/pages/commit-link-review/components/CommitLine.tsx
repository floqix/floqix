import { useState } from 'react';
import type { ReactNode } from 'react';
import { ArrivalGlow } from '@/components/claude-input/components/chat-side-panel/components/artifact-list/components/ArrivalGlow';
import type { DemoCommit } from '../lib/interfaces/DemoCommit';
import { CommitChanges } from './CommitChanges';

// A commit in the side panel (commit), on a line of its own as the app lists one today:
// its hash cut short, the first line of its message, cut short to the line, and when
// Claude made it. A click anywhere on the line opens the commit under it, standing in
// for viewing a commit on this computer, which comes later: what it changed (see
// CommitChanges), or what an option shows there instead (view). Another click closes it.
//
// Each option fills the rest: what goes before the hash (lead), what takes the place of
// the grey hash (hash), what goes after the title (marker), and the buttons at the end
// (actions), which show while you point at the line or reach one with the keyboard, and
// while a menu one of them opened is open.
// Each of these sits above the line's own button, so a click on one is its own. The
// line lights up (glow) as the commit arrives or changes, again at each step (step) it
// does.
//
// Its look, as the app's (see CommitRow): a 32px line with 8px corners and the 4% tint
// while pointed at; the hash in the 11px mono font in grey, the title in 13px and the
// time in 11px light grey; the buttons fading in over 150ms. What opens under it lines
// up with the title.
interface CommitLineProps {
  commit: DemoCommit;
  glow: boolean;
  step: number;
  lead?: ReactNode;
  hash?: ReactNode;
  marker?: ReactNode;
  actions?: ReactNode;
  view?: ReactNode;
}

export function CommitLine({ commit, glow, step, lead, hash, marker, actions, view }: CommitLineProps) {
  const [open, setOpen] = useState(false);

  function handleClick() {
    setOpen((now) => !now);
  }

  return (
    <div className="group/commit relative flex flex-col rounded-lg has-[:focus-visible]:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover">
      {glow ? <ArrivalGlow key={step} /> : null}
      <div className={`relative flex h-8 items-center gap-2.5 pr-0.5 ${lead ? 'pl-0.5' : 'pl-2'}`}>
        {lead ? <span className="relative z-10 flex shrink-0 items-center">{lead}</span> : null}
        {hash ? (
          <span className="relative z-10 flex shrink-0 items-center">{hash}</span>
        ) : (
          <span className="shrink-0 font-mono text-caption text-muted-foreground">{commit.sha}</span>
        )}
        {/* The line's own button, which reaches over the whole line (after:), under
            what the option puts on it. */}
        <button
          type="button"
          aria-expanded={open}
          onClick={handleClick}
          className="min-w-0 flex-1 cursor-pointer truncate text-left text-control text-foreground outline-none after:absolute after:inset-0"
        >
          {commit.title}
        </button>
        {marker ? <span className="relative z-10 flex shrink-0 items-center">{marker}</span> : null}
        <span className="shrink-0 text-caption text-passive tabular-nums">{commit.time}</span>
        {actions ? (
          <span className="relative z-10 flex shrink-0 items-center opacity-0 transition-opacity duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover/commit:opacity-100 focus-within:opacity-100 has-[[data-state=open]]:opacity-100 motion-reduce:transition-none">
            {actions}
          </span>
        ) : null}
      </div>
      {open ? (
        <div className={`flex flex-col gap-2 pr-3 pb-2.5 ${lead ? 'pl-[94px]' : 'pl-[66px]'}`}>
          {view ?? <CommitChanges files={commit.files} />}
        </div>
      ) : null}
    </div>
  );
}
