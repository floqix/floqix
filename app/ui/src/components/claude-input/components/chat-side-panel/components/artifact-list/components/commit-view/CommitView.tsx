import { createRef, useEffect, useRef, type KeyboardEvent } from 'react';
import { ArrowLeft, ChevronDown, ChevronUp } from '@mynaui/icons-react';
import { SidePanelCorner } from '@/components/claude-input/components/chat-side-panel/lib/sidePanelCorner';
import { IconButton } from '@/components/common/IconButton';
import { ChatTime } from '@/components/claude-input/lib/chatTime';
import type { CommitPageFinder } from '@/components/claude-input/components/chat-side-panel/components/artifact-list/lib/commitPageFinder';
import type { CommitArtifact } from '@/lib/bridge';
import { CommitBody } from './components/CommitBody';
import { CommitActions } from './components/commit-actions/CommitActions';
import { CommitMessage } from './lib/commitMessage';
import { CommitMessageReader } from './lib/commitMessageReader';

// How many characters of a hash the view shows, as git abbreviates one.
const SHORT_SHA = 7;

// A commit Claude made in the chat (commit, as it reported it, with when), in a view of
// its own in the side panel, in the list's place, as the user picked from a design
// review, which a click on its line opens (see CommitRow). At its top: the back arrow
// (backArrow), which goes back to the list (onBack), as Escape anywhere in the view does;
// "Commit" and its hash; and the arrows to the newer and older commits (onNewer and
// onOlder, missing at the newest and the oldest, which turns their arrow off). Under them,
// its whole title as the view's heading, its hash, branch and when Claude made it, what
// you can do with it (see CommitActions), and its whole body, never folded (see
// CommitBody), as git keeps it in the first of folders that's there, read as the view
// shows the commit (see CommitMessageReader). Until git answers, the title Claude reported
// shows. When git can't find the commit, or the chat is on a host (host, its name), whose
// folders the app can't look in yet, the view says so in place of the body. Each commit
// opens at its top. What the commit changed is to come here too, under its message.
//
// Whether the commit is pushed, and so has a page to open, git says too, through finder
// (see CommitPageFinder), asked as the view shows the commit, and again as you point at
// the view or reach it with the keyboard, as Claude may have pushed the commit since.
//
// Its look: it slides in from the right over 200ms as it opens, but not under reduced
// motion. Its top is as the panel's, clear of the panel's tabs and button (see
// SidePanelCorner), with the quiet 24px icon buttons, named by the system's own tooltip,
// as a dialog's back arrow is, so Escape goes back at once rather than first closing a
// tooltip, and "Commit" in 12px grey, the hash in the mono font. Under it, 16px in and
// scrolling on its own with a thin scrollbar, the title in 15px semibold, wrapping, the
// line under it in 11px grey, the hash and branch in the mono font, the row of what you
// can do, then a hairline and the body, or what the view says in its place in 14px grey.
interface CommitViewProps {
  commit: CommitArtifact & { reportedAt: number };
  folders: string[];
  host?: string;
  finder: CommitPageFinder;
  backArrow: ReturnType<typeof createRef<HTMLButtonElement>>;
  onNewer?: () => void;
  onOlder?: () => void;
  onBack: () => void;
}

export function CommitView({ commit, folders, host, finder, backArrow, onNewer, onOlder, onBack }: CommitViewProps) {
  const reader = CommitMessageReader.useCommitMessageReader();
  // The arrows, so a step to the newest or oldest commit, which turns off the arrow just
  // pressed, hands the focus to the other one rather than drop it.
  const newerArrow = useRef<HTMLButtonElement>(null);
  const olderArrow = useRef<HTMLButtonElement>(null);
  const short = commit.sha.slice(0, SHORT_SHA);
  const result = host ? undefined : reader.resultOf(commit.sha);
  const message = result?.message;
  const title = message === undefined ? (commit.title ?? short) : CommitMessage.title(message);
  const body = message === undefined ? '' : CommitMessage.body(message);
  const note = host
    ? `Can't read commits on ${host} yet, so only the title Claude gave shows.`
    : result?.unavailable
      ? "Couldn't find this commit, so only the title Claude gave shows."
      : message !== undefined && !body
        ? 'Its message is only its title.'
        : undefined;

  // Reads the commit's whole message, and asks whether it's pushed, as the view shows it,
  // unless the chat is on a host.
  useEffect(() => {
    if (!host) reader.read({ sha: commit.sha, folders });
    lookUp();
  }, [commit.sha, host]);

  // Asks where the commit is on the web, unless the chat is on a host.
  function lookUp() {
    if (!host) finder.refresh({ sha: commit.sha, folders });
  }

  // The commit's whole message, once git has given it, or the title that shows when it
  // can't.
  async function wholeMessage() {
    return (await reader.onceRead(commit.sha))?.message ?? title;
  }

  function handlePointerOver() {
    lookUp();
  }

  function handleFocus() {
    lookUp();
  }

  function handleBack() {
    onBack();
  }

  function handleNewer() {
    onNewer?.();
    requestAnimationFrame(() => {
      if (newerArrow.current?.disabled) olderArrow.current?.focus();
    });
  }

  function handleOlder() {
    onOlder?.();
    requestAnimationFrame(() => {
      if (olderArrow.current?.disabled) newerArrow.current?.focus();
    });
  }

  // Escape goes back to the list, unless something in the view took it first, such as a
  // tooltip closing; and the chat, seeing it taken, doesn't stop Claude with it.
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    event.preventDefault();
    onBack();
  }

  return (
    <div
      // Focusable from a click, so Escape goes back from wherever you clicked in it.
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      onPointerOver={handlePointerOver}
      onFocus={handleFocus}
      className="flex h-full animate-in flex-col outline-none fade-in-0 slide-in-from-right-4 duration-200 motion-reduce:animate-none"
    >
      <header className={`flex shrink-0 items-center gap-1 pt-2.5 pb-1 pl-2 ${SidePanelCorner.CLEAR}`}>
        <IconButton ref={backArrow} label="Back to the artifacts" title="Back (Esc)" onClick={handleBack}>
          <ArrowLeft size={14} aria-hidden="true" />
        </IconButton>
        <p className="min-w-0 flex-1 truncate text-small text-muted-foreground">
          Commit <span className="font-mono">{short}</span>
        </p>
        <IconButton ref={newerArrow} label="Newer commit" title="Newer commit" disabled={!onNewer} onClick={handleNewer}>
          <ChevronUp size={14} aria-hidden="true" />
        </IconButton>
        <IconButton ref={olderArrow} label="Older commit" title="Older commit" disabled={!onOlder} onClick={handleOlder}>
          <ChevronDown size={14} aria-hidden="true" />
        </IconButton>
      </header>
      <div
        key={commit.sha}
        className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pt-2 pb-5 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]"
      >
        <div className="flex flex-col gap-1.5">
          <h2 className="text-subtitle wrap-break-word text-foreground">{title}</h2>
          <p className="text-caption text-muted-foreground">
            <span className="font-mono">{short}</span>
            {commit.branch ? (
              <>
                {' · '}
                <span className="font-mono">{commit.branch}</span>
              </>
            ) : null}
            {' · '}
            <span className="tabular-nums">{ChatTime.format(commit.reportedAt)}</span>
          </p>
          <CommitActions sha={commit.sha} message={wholeMessage} host={host} finder={finder} />
        </div>
        <hr className="border-divider" />
        {body ? <CommitBody body={body} /> : note ? <p className="text-body text-muted-foreground">{note}</p> : null}
      </div>
    </div>
  );
}
