import { GitCommit, GitPullRequest } from '@mynaui/icons-react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import type { ReportedArtifact } from '@/lib/bridge';
import { ArrivalNote } from '../lib/arrivalNote';
import { ArtifactWords } from '../lib/artifactWords';
import { DemoChat } from '../lib/demoChat';
import { StoryControls } from './StoryControls';
import { DemoWindow } from './demo-window/DemoWindow';

// Option E: a note under the side panel's button for six seconds as each commit or pull
// request arrives, which shows it in the side panel.
export function NoteDemo() {
  const chat = DemoChat.useDemoChat();
  const note = ArrivalNote.useArrivalNote(chat);
  const told = note.tellsOf(chat.artifacts());

  function handleShow() {
    const newest = told.at(-1);
    note.dismiss();
    if (newest) chat.showInPanel(newest);
  }

  function handleHold() {
    note.hold();
  }

  function handleRelease() {
    note.release();
  }

  return (
    <div className="flex flex-col gap-3">
      <StoryControls chat={chat} hint="Watch under the side panel's button as Claude commits, then click Show. Come back later to see what's left." />
      <DemoWindow
        chat={chat}
        underButton={
          told.length > 0 ? <ArrivalNoteCard artifacts={told} onShow={handleShow} onHold={handleHold} onRelease={handleRelease} /> : null
        }
      />
    </div>
  );
}

// The note (see ArrivalNote) of what just arrived (artifacts), 6px under the side panel's
// button, its right edge under the button's: for one, its icon, what Claude did, "Opened
// pull request #57", over its title; for more, the commit icon, how many of each, "2
// commits and a pull request", over "In the side panel". Then Show, the app's small grey
// button, which shows them in the side panel (onShow). Pointing at it holds it (onHold),
// and letting go starts its time again (onRelease).
//
// Its look: a popup's white card, 260px wide, with the hairline, 10px corners and the
// popup shadow, 12px in on its left and 8px on its right; the icon 14px, the pull
// request's in GitHub's green; the line 12px medium near-black over 11px grey, each cut
// short. It fades in sliding down 4px over 200ms.
interface ArrivalNoteCardProps {
  artifacts: ReportedArtifact[];
  onShow: () => void;
  onHold: () => void;
  onRelease: () => void;
}

function ArrivalNoteCard({ artifacts, onShow, onHold, onRelease }: ArrivalNoteCardProps) {
  const only = artifacts.length === 1 ? artifacts[0] : undefined;
  const pullRequest = only?.kind === 'pull_request';
  const Icon = pullRequest ? GitPullRequest : GitCommit;
  const words = only ? ArtifactWords.made(only) : ArtifactWords.count(artifacts);
  const detail = only?.title ?? 'In the side panel';

  function handleShow() {
    onShow();
  }

  function handleEnter() {
    onHold();
  }

  function handleLeave() {
    onRelease();
  }

  return (
    <div
      role="status"
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      className="flex w-[300px] animate-in items-center gap-2.5 rounded-[10px] border border-border bg-popover py-2 pr-2 pl-3 shadow-popover fade-in-0 slide-in-from-top-1 duration-200 motion-reduce:animate-none"
    >
      <Icon size={14} aria-hidden="true" className={`shrink-0 ${pullRequest ? 'text-success' : 'text-muted-foreground'}`} />
      <div className="flex min-w-0 flex-1 flex-col">
        <p className="truncate text-small font-medium text-foreground first-letter:uppercase">{words}</p>
        <p className="truncate text-caption text-muted-foreground">{detail}</p>
      </div>
      <button type="button" onClick={handleShow} className={DIALOG_BUTTONS_SMALL.secondary}>
        Show
      </button>
    </div>
  );
}
