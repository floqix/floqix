import { useRef, useState, type KeyboardEvent, type RefObject } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from '@mynaui/icons-react';
import { IconButton } from '@/components/common/IconButton';
import { CommitMessage } from '../lib/commitMessage';
import type { DemoCommit } from '../lib/interfaces/DemoCommit';
import { SampleCommits } from '../lib/sampleCommits';
import { CommitBody } from './CommitBody';
import { DemoCommitMenu } from './DemoCommitMenu';
import { DemoFrame } from './DemoFrame';
import { PanelList } from './PanelList';

// How many characters of a hash a line shows, as git prints one cut short.
const SHORT_SHA = 7;

// The look of the arrows that step to the newer and older commits: the app's quiet 24px
// icon button (see IconButton), which fades to 40% and takes no clicks while there's no
// commit that way. Kept whole for Tailwind to find.
const ARROW =
  'relative isolate inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none select-none transition-[background-color,border-color,color,box-shadow,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] before:pointer-events-none before:absolute before:inset-1 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-none before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:text-foreground hover:before:inset-0 hover:before:opacity-100 hover:before:transition-[inset] focus-visible:text-foreground focus-visible:before:inset-0 focus-visible:before:opacity-100 focus-visible:before:transition-[inset] active:before:inset-0 active:before:bg-interactive-active active:before:opacity-100 active:before:transition-[inset] disabled:pointer-events-none disabled:opacity-40 motion-reduce:transition-none motion-reduce:before:inset-0 motion-reduce:before:transition-none!';

// Option D: each commit on its line, as now, with an arrow at its end, and a click on the
// line opens the commit's own page in the panel, in the list's place: its whole title as
// the page's heading, its hash, branch and time, and its whole body. The back arrow, or
// Escape, goes back to the list, to the line it came from; the arrows at the top step to
// the newer and older commits. The demo opens on the newest commit's page.
export function CommitPageDemo() {
  const [width, setWidth] = useState(500);
  const [joined, setJoined] = useState(true);
  // The hash of the commit whose page is open, or undefined while the list shows.
  const [shown, setShown] = useState<string | undefined>(SampleCommits.COMMITS[0]?.sha);
  // Each commit's line, by its hash, to go back to the one a page came from, and the
  // page's back arrow, to go to as a page opens.
  const lines = useRef(new Map<string, HTMLButtonElement>());
  const back = useRef<HTMLButtonElement>(null);
  const commit = SampleCommits.COMMITS.find((each) => each.sha === shown);

  function handleOpen(sha: string) {
    setShown(sha);
    requestAnimationFrame(() => back.current?.focus());
  }

  function handleStep(sha: string) {
    setShown(sha);
  }

  function handleBack(sha: string) {
    setShown(undefined);
    requestAnimationFrame(() => lines.current.get(sha)?.focus());
  }

  return (
    <DemoFrame width={width} joined={joined} onWidthChange={setWidth} onJoinedChange={setJoined}>
      {commit ? (
        <CommitPage commit={commit} joined={joined} backRef={back} onStep={handleStep} onBack={handleBack} />
      ) : (
        <div className="flex min-h-0 flex-1 animate-in flex-col fade-in-0 slide-in-from-left-4 duration-200 motion-reduce:animate-none">
          <PanelList>
            <ul className="flex flex-col">
              {SampleCommits.COMMITS.map((each) => (
                <li key={each.sha}>
                  <PageRow commit={each} lineRef={(line) => void (line && lines.current.set(each.sha, line))} onOpen={handleOpen} />
                </li>
              ))}
            </ul>
          </PanelList>
        </div>
      )}
    </DemoFrame>
  );
}

// A commit (commit) on its line, as the panel lists one now, with an arrow at its end
// that says the line opens a page: its hash cut short, its title cut short to the line,
// when Claude made it, the arrow, and its ⋯ while you point at the line (see
// DemoCommitMenu). A click on the line hands its hash to onOpen. lineRef gets the line's
// button, to go back to.
//
// Its look: as the panel's commit line, 32px with 8px corners and the 4% tint while
// pointed at; the arrow 12px in the chat's grey, as a step's chevron.
interface PageRowProps {
  commit: DemoCommit;
  lineRef: (line: HTMLButtonElement | null) => void;
  onOpen: (sha: string) => void;
}

function PageRow({ commit, lineRef, onOpen }: PageRowProps) {
  function handleClick() {
    onOpen(commit.sha);
  }

  return (
    <div className="group/commit relative flex h-8 items-center rounded-lg pr-1 has-[:focus-visible]:bg-interactive-hover has-[[data-state=open]]:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover">
      <button
        ref={lineRef}
        type="button"
        onClick={handleClick}
        className="flex h-full min-w-0 flex-1 cursor-pointer items-center gap-2.5 pl-2 text-left outline-none"
      >
        <span className="shrink-0 font-mono text-caption text-muted-foreground">{commit.sha.slice(0, SHORT_SHA)}</span>
        <span className="min-w-0 flex-1 truncate text-control text-foreground">{CommitMessage.title(commit.message)}</span>
        <span className="shrink-0 text-caption text-passive tabular-nums">{commit.time}</span>
        <ChevronRight size={12} stroke={2} aria-hidden="true" className="shrink-0 text-chat-muted" />
      </button>
      <span className="ml-2.5 flex shrink-0 opacity-0 transition-opacity duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover/commit:opacity-100 focus-within:opacity-100 has-[[data-state=open]]:opacity-100 motion-reduce:transition-none">
        <DemoCommitMenu commit={commit} />
      </span>
    </div>
  );
}

// A commit's own page in the panel (commit), in the list's place: at its top, the back
// arrow (backRef), which hands the commit's hash to onBack, "Commit" with its hash, the
// arrows that hand the newer or older commit's hash to onStep, and the commit's ⋯, whose
// menu starts with Copy message (see DemoCommitMenu). Under them, the title, wrapped, as
// the page's heading; its hash, branch and when Claude made it; then its whole body (see
// CommitBody), its lines joined or not (joined), scrolled back to its top for each
// commit. Escape anywhere on the page goes back too. It slides in from the right as it
// opens.
//
// Its look: the panel's own top, clear of its button; the heading 15px semibold, the line
// under it 11px grey with the hash and branch in the mono font, a hairline, and the body
// 13px on 20px lines, 16px in.
interface CommitPageProps {
  commit: DemoCommit;
  joined: boolean;
  backRef: RefObject<HTMLButtonElement | null>;
  onStep: (sha: string) => void;
  onBack: (sha: string) => void;
}

function CommitPage({ commit, joined, backRef, onStep, onBack }: CommitPageProps) {
  const commits = SampleCommits.COMMITS;
  const index = commits.findIndex((each) => each.sha === commit.sha);
  const newer = commits[index - 1];
  const older = commits[index + 1];
  const body = CommitMessage.body(commit.message);
  // The two arrows, so a step to the newest or oldest commit, which turns off the arrow
  // just pressed, can hand the focus to the other rather than drop it.
  const newerArrow = useRef<HTMLButtonElement>(null);
  const olderArrow = useRef<HTMLButtonElement>(null);

  function handleBack() {
    onBack(commit.sha);
  }

  function handleNewer() {
    if (!newer) return;
    onStep(newer.sha);
    if (!commits[index - 2]) requestAnimationFrame(() => olderArrow.current?.focus());
  }

  function handleOlder() {
    if (!older) return;
    onStep(older.sha);
    if (!commits[index + 2]) requestAnimationFrame(() => newerArrow.current?.focus());
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    event.preventDefault();
    onBack(commit.sha);
  }

  return (
    <div onKeyDown={handleKeyDown} className="flex min-h-0 flex-1 animate-in flex-col fade-in-0 slide-in-from-right-4 duration-200 motion-reduce:animate-none">
      <header className="flex shrink-0 items-center gap-1 pt-2 pr-11 pb-1 pl-2">
        <IconButton ref={backRef} label="Back to the artifacts" onClick={handleBack}>
          <ChevronLeft size={16} aria-hidden="true" />
        </IconButton>
        <p className="min-w-0 flex-1 truncate text-small text-muted-foreground">
          Commit <span className="font-mono">{commit.sha.slice(0, SHORT_SHA)}</span>
        </p>
        <button ref={newerArrow} type="button" aria-label="Newer commit" disabled={!newer} onClick={handleNewer} className={ARROW}>
          <ChevronUp size={14} aria-hidden="true" />
        </button>
        <button ref={olderArrow} type="button" aria-label="Older commit" disabled={!older} onClick={handleOlder} className={ARROW}>
          <ChevronDown size={14} aria-hidden="true" />
        </button>
        <DemoCommitMenu commit={commit} withMessage />
      </header>
      <div
        key={commit.sha}
        className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pt-2 pb-5 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]"
      >
        <div className="flex flex-col gap-2">
          <h2 className="text-subtitle wrap-break-word text-foreground">{CommitMessage.title(commit.message)}</h2>
          <p className="text-caption text-muted-foreground">
            <span className="font-mono">{commit.sha.slice(0, SHORT_SHA)}</span> · <span className="font-mono">{commit.branch}</span> ·{' '}
            <span className="tabular-nums">today at {commit.time}</span>
          </p>
        </div>
        <hr className="border-divider" />
        {body ? (
          <CommitBody body={body} joined={joined} size="regular" />
        ) : (
          <p className="text-control text-muted-foreground">The message has nothing more than its title.</p>
        )}
      </div>
    </div>
  );
}
