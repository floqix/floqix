import { useState } from 'react';
import { HoverCard } from 'radix-ui';
import { CommitMessage } from '../lib/commitMessage';
import type { DemoCommit } from '../lib/interfaces/DemoCommit';
import { SampleCommits } from '../lib/sampleCommits';
import { CommitBody } from './CommitBody';
import { DemoCommitMenu } from './DemoCommitMenu';
import { DemoFrame } from './DemoFrame';
import { PanelList } from './PanelList';

// How many characters of a hash a line shows, as git prints one cut short.
const SHORT_SHA = 7;

// Option B: each commit on its line, as now, and pointing at the line for half a second,
// or reaching it with Tab, opens a card at the panel's left, over the chat, with the
// whole message. The card stays while the pointer moves onto it, so its text can be
// selected and copied, and goes when the pointer leaves both, or on Escape.
export function HoverCardDemo() {
  const [width, setWidth] = useState(500);
  const [joined, setJoined] = useState(true);

  return (
    <DemoFrame width={width} joined={joined} onWidthChange={setWidth} onJoinedChange={setJoined}>
      <PanelList>
        <ul className="flex flex-col">
          {SampleCommits.COMMITS.map((commit) => (
            <li key={commit.sha}>
              <HoverRow commit={commit} joined={joined} />
            </li>
          ))}
        </ul>
      </PanelList>
    </DemoFrame>
  );
}

// A commit (commit) on its line, as the panel lists one now: its hash cut short, its
// title cut short to the line and when Claude made it, with its ⋯ at the end while you
// point at it (see DemoCommitMenu). Pointing at the line opens its card (see
// MessageCard), its body's lines joined or not (joined). A click on the line stays free
// for viewing the commit's changes, which is to come.
//
// Its look: as the panel's commit line, 32px with 8px corners and the 4% tint while
// pointed at or while its card or menu is open.
interface HoverRowProps {
  commit: DemoCommit;
  joined: boolean;
}

function HoverRow({ commit, joined }: HoverRowProps) {
  return (
    <HoverCard.Root openDelay={500} closeDelay={150}>
      <div className="group/commit relative flex h-8 items-center rounded-lg pr-1 has-[:focus-visible]:bg-interactive-hover has-[[data-state=open]]:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover">
        <HoverCard.Trigger asChild>
          <button type="button" className="flex h-full min-w-0 flex-1 cursor-default items-center gap-2.5 pl-2 text-left outline-none">
            <span className="shrink-0 font-mono text-caption text-muted-foreground">{commit.sha.slice(0, SHORT_SHA)}</span>
            <span className="min-w-0 flex-1 truncate text-control text-foreground">{CommitMessage.title(commit.message)}</span>
            <span className="shrink-0 text-caption text-passive tabular-nums">{commit.time}</span>
          </button>
        </HoverCard.Trigger>
        <span className="ml-2.5 flex shrink-0 opacity-0 transition-opacity duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover/commit:opacity-100 focus-within:opacity-100 has-[[data-state=open]]:opacity-100 motion-reduce:transition-none">
          <DemoCommitMenu commit={commit} />
        </span>
      </div>
      <HoverCard.Portal>
        <HoverCard.Content
          side="left"
          align="start"
          sideOffset={12}
          collisionPadding={12}
          className="z-50 flex max-h-(--radix-hover-card-content-available-height) w-[400px] origin-(--radix-hover-card-content-transform-origin) animate-in flex-col overflow-y-auto rounded-[10px] border border-border bg-popover p-3 shadow-popover fade-in-0 zoom-in-95 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin] data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95"
        >
          <MessageCard commit={commit} joined={joined} />
        </HoverCard.Content>
      </HoverCard.Portal>
    </HoverCard.Root>
  );
}

// What a commit's card says (commit): its whole title, wrapped; under it its hash, branch
// and when Claude made it; then its body (see CommitBody), its lines joined or not
// (joined).
//
// Its look: the title 13px medium, the line under it 11px grey with the hash in the mono
// font, and the body 12px on relaxed lines, 12px under them.
interface MessageCardProps {
  commit: DemoCommit;
  joined: boolean;
}

function MessageCard({ commit, joined }: MessageCardProps) {
  const body = CommitMessage.body(commit.message);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-0.5">
        <p className="text-control font-medium wrap-break-word text-foreground">{CommitMessage.title(commit.message)}</p>
        <p className="text-caption text-muted-foreground">
          <span className="font-mono">{commit.sha.slice(0, SHORT_SHA)}</span> · <span className="font-mono">{commit.branch}</span> ·{' '}
          <span className="tabular-nums">{commit.time}</span>
        </p>
      </div>
      {body ? <CommitBody body={body} joined={joined} size="small" /> : null}
    </div>
  );
}
