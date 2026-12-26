import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { PreviewFrame } from '@/components/claude-input/components/chat-side-panel/components/artifact-list/components/PreviewFrame';
import { ChatTime } from '@/components/claude-input/lib/chatTime';
import { ArrivalGlow } from '@/components/common/ArrivalGlow';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import recipeCard from '@/pages/side-panel-diff-review/lib/asked-changes/samples/recipe-card.html?raw';
import { DemoCorner } from '@/pages/side-panel-diff-review/lib/demoCorner';
import type { DemoCommit } from '@/pages/side-panel-diff-review/lib/interfaces/DemoCommit';
import { DemoPreview } from './DemoPreview';

const TITLE = 'Recipe card, two sizes';
const FILE = '.artifacts/recipe-card.html';

// How long ago Claude made the mockup.
const MADE_MS = 8 * 60_000;

// The Artifacts tab, drawn as the app's is (see ArtifactList): the commits, the newest first, with
// the mockup that Claude made before the session's latest work, or the mockup's own view in the
// list's place (previewing). shown says whether the tab is in view, and a commit that has arrived
// since the demo started lights up once it is.
interface DemoArtifactsProps {
  commits: DemoCommit[];
  previewing: boolean;
  shown: boolean;
  clear: keyof typeof DemoCorner.CLEAR;
  onPreviewToggle: () => void;
}

export function DemoArtifacts({ commits, previewing, shown, clear, onPreviewToggle }: DemoArtifactsProps) {
  const openRef = useRef<HTMLButtonElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const [madeAt] = useState(() => Date.now() - MADE_MS);

  // The focus goes to the back arrow as the preview opens, and back to Open as it closes.
  function handleOpen() {
    flushSync(() => onPreviewToggle());
    backRef.current?.focus({ preventScroll: true });
  }

  function handleBack() {
    flushSync(() => onPreviewToggle());
    openRef.current?.focus({ preventScroll: true });
  }

  return (
    <div className="relative h-full">
      <div inert={previewing} className={`flex h-full flex-col ${previewing ? 'invisible' : ''}`}>
        <header className={`flex shrink-0 flex-col pt-2.5 pb-3 pl-4 ${DemoCorner.CLEAR[clear]}`}>
          <h2 className="text-subtitle text-foreground">Artifacts</h2>
          <p className="text-small text-muted-foreground">1 preview · {commits.length} commits</p>
        </header>
        <div className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto pb-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
          <h3 className="px-4 py-1 text-small font-medium text-muted-foreground">Today</h3>
          <ul className="flex flex-col gap-2 px-4">
            {commits
              .filter((commit) => commit.arrived)
              .map((commit) => (
                <CommitLine key={commit.sha} commit={commit} shown={shown && !previewing} />
              ))}
            <li className="flex gap-3 rounded-[10px] border border-border bg-card p-3">
              <div onClick={handleOpen} className="relative h-[70px] w-[112px] shrink-0 cursor-pointer overflow-hidden rounded-md border border-border bg-card">
                <div className="absolute top-0 left-0 h-[700px] w-[1120px] origin-top-left scale-[0.1]">
                  <PreviewFrame html={recipeCard} title={`Thumbnail of ${TITLE}`} still />
                </div>
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <p className="line-clamp-2 text-control font-medium wrap-break-word text-foreground">{TITLE}</p>
                <p className="text-caption text-muted-foreground tabular-nums">{ChatTime.timeOfDay(madeAt)}</p>
                <p className="truncate font-mono text-caption text-muted-foreground">{FILE}</p>
                <div className="mt-1.5 flex items-center gap-1">
                  <button ref={openRef} type="button" onClick={handleOpen} className={DIALOG_BUTTONS_SMALL.secondary}>
                    Open
                  </button>
                </div>
              </div>
            </li>
            {commits
              .filter((commit) => !commit.arrived)
              .map((commit) => (
                <CommitLine key={commit.sha} commit={commit} shown={shown && !previewing} />
              ))}
          </ul>
        </div>
      </div>
      {previewing && (
        <div className="absolute inset-0">
          <DemoPreview title={TITLE} file={FILE} html={recipeCard} clear={clear} backRef={backRef} onBack={handleBack} />
        </div>
      )}
    </div>
  );
}

// A commit (commit), drawn as the app's line for one (see CommitRow), but it doesn't open. One that
// has arrived lights up as the list first shows it (shown).
interface CommitLineProps {
  commit: DemoCommit;
  shown: boolean;
}

function CommitLine({ commit, shown }: CommitLineProps) {
  const { sha, title, at, arrived } = commit;
  const [wasShown, setWasShown] = useState(shown);
  if (shown && !wasShown) setWasShown(true);

  return (
    <li className="relative flex h-8 items-center gap-2.5 rounded-lg px-2">
      {arrived && wasShown && <ArrivalGlow />}
      <span className="shrink-0 font-mono text-caption text-muted-foreground">{sha}</span>
      <span className="min-w-0 flex-1 truncate text-control text-foreground">{title}</span>
      <span className="shrink-0 text-caption text-passive tabular-nums">{ChatTime.timeOfDay(at)}</span>
    </li>
  );
}
