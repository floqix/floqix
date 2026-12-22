import { useId, useRef, useState } from 'react';
import { ChevronDown } from '@mynaui/icons-react';
import { CommitMessage } from '../lib/commitMessage';
import { FoldCheck } from '../lib/foldCheck';
import type { DemoCommit } from '../lib/interfaces/DemoCommit';
import { SampleCommits } from '../lib/sampleCommits';
import { CommitBody } from './CommitBody';
import { DemoCommitMenu } from './DemoCommitMenu';
import { DemoFrame } from './DemoFrame';
import { PanelList } from './PanelList';

// How many characters of a hash a commit shows, as git prints one cut short.
const SHORT_SHA = 7;

// How tall a body is folded to, in px: three of its lines, at 12px on 1.6 lines.
const FOLD_HEIGHT = 58;

// Option C: every commit with its whole message, as git log prints them when it isn't
// told to keep each to a line: its hash and time over its title, wrapped, and its body
// under that, folded to its first three lines, with Show more to read the rest.
export function WholeMessageDemo() {
  const [width, setWidth] = useState(500);
  const [joined, setJoined] = useState(true);

  return (
    <DemoFrame width={width} joined={joined} onWidthChange={setWidth} onJoinedChange={setJoined}>
      <PanelList>
        <ul className="flex flex-col">
          {SampleCommits.COMMITS.map((commit) => (
            <li key={commit.sha} className="border-t border-divider first:border-t-0">
              <WholeCommit commit={commit} joined={joined} />
            </li>
          ))}
        </ul>
      </PanelList>
    </DemoFrame>
  );
}

// A commit (commit) with its whole message: a line with its hash cut short and when
// Claude made it, and its ⋯ at the end while you point at the commit (see
// DemoCommitMenu); under it the title, wrapped; then the body (see CommitBody), its lines
// joined or not (joined), folded to three lines when it's longer, fading out over its
// last line, with Show more under it, which opens it, then says Show less. A click on the
// commit stays free for viewing its changes, which is to come.
//
// Its look: 8px in, 10px between commits, with a hairline between them; the hash 11px
// mono grey and the time 11px light grey, the title 13px medium, the body 12px on relaxed
// lines; Show more as under a long message you sent, 12px grey with a chevron.
interface WholeCommitProps {
  commit: DemoCommit;
  joined: boolean;
}

function WholeCommit({ commit, joined }: WholeCommitProps) {
  const [open, setOpen] = useState(false);
  const content = useRef<HTMLDivElement>(null);
  const folds = FoldCheck.useFolds(content, FOLD_HEIGHT);
  const bodyId = useId();
  const body = CommitMessage.body(commit.message);
  const folded = folds && !open;

  function handleToggle() {
    setOpen((now) => !now);
  }

  return (
    <div className="group/commit flex flex-col gap-1 px-2 pt-2 pb-2.5">
      <div className="flex h-5 items-center gap-2.5">
        <span className="shrink-0 font-mono text-caption text-muted-foreground">{commit.sha.slice(0, SHORT_SHA)}</span>
        <span className="min-w-0 flex-1 text-caption text-passive tabular-nums">{commit.time}</span>
        <span className="-my-0.5 flex shrink-0 opacity-0 transition-opacity duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover/commit:opacity-100 focus-within:opacity-100 has-[[data-state=open]]:opacity-100 motion-reduce:transition-none">
          <DemoCommitMenu commit={commit} />
        </span>
      </div>
      <p className="text-control font-medium wrap-break-word text-foreground">{CommitMessage.title(commit.message)}</p>
      {body ? (
        <div
          id={bodyId}
          className={folded ? 'max-h-[58px] overflow-hidden [mask-image:linear-gradient(to_bottom,black_55%,transparent)]' : ''}
        >
          <div ref={content}>
            <CommitBody body={body} joined={joined} size="small" />
          </div>
        </div>
      ) : null}
      {folds ? (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={handleToggle}
          className="relative isolate -mx-2 flex h-6 w-fit shrink-0 cursor-pointer items-center justify-center gap-1 rounded-md px-2 text-small whitespace-nowrap text-chat-muted outline-none select-none transition-[background-color,border-color,color,box-shadow,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] before:pointer-events-none before:absolute before:inset-1 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-none before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:before:inset-0 hover:before:opacity-100 hover:before:transition-[inset] focus-visible:before:inset-0 focus-visible:before:opacity-100 focus-visible:before:transition-[inset] active:before:inset-0 active:before:bg-interactive-active active:before:opacity-100 active:before:transition-[inset] motion-reduce:transition-none motion-reduce:before:inset-0 motion-reduce:before:transition-none!"
        >
          {open ? 'Show less' : 'Show more'}
          <ChevronDown
            size={14}
            aria-hidden="true"
            className={`shrink-0 transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}
          />
        </button>
      ) : null}
    </div>
  );
}
