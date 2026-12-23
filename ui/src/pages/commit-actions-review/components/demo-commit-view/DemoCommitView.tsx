import { Fragment, useRef } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { ArrowLeft, ChevronDown, ChevronUp } from '@mynaui/icons-react';
import { IconButton } from '@/components/common/IconButton';
import { CommitBody } from '@/components/claude-input/components/chat-side-panel/components/artifact-list/components/commit-view/components/CommitBody';
import { CommitMessage } from '@/components/claude-input/components/chat-side-panel/components/artifact-list/components/commit-view/lib/commitMessage';
import { ChatTime } from '@/components/claude-input/lib/chatTime';
import { DemoSettings } from '@/pages/commit-actions-review/lib/demoSettings';
import type { OptionViewProps } from '@/pages/commit-actions-review/lib/interfaces/OptionViewProps';
import { SampleCommits } from '@/pages/commit-actions-review/lib/sampleCommits';
import { WholeWords } from './components/WholeWords';

// An open commit in the side panel, as the app draws it (see CommitView), without its ⋯,
// and with a place for each part an option may add:
// - topHash: what takes the place of the hash after "Commit" at the top. The line under
//   the title then leaves the hash out, rather than show it twice.
// - topEnd: at the end of the top row, after the arrows
// - titleEnd: at the end of the title's first line
// - factsEnd: at the end of the line under the title, with the branch and the time
// - underFacts: a row of its own under that line
//
// At the top, the back arrow, or Escape anywhere in the view, goes back to the list, and
// the arrows step to the newer and older commits; where there's no room for the words
// "Commit" and the hash between them, they go rather than be cut short. The branch's name
// is cut short when its line is too narrow.
//
// Its look: the app's own view's, with what titleEnd and factsEnd hold lined up with the
// text's right edge, and not making their lines any taller.
interface DemoCommitViewProps extends OptionViewProps {
  topHash?: ReactNode;
  topEnd?: ReactNode;
  titleEnd?: ReactNode;
  factsEnd?: ReactNode;
  underFacts?: ReactNode;
}

export function DemoCommitView({ commit, backArrow, onNewer, onOlder, onBack, topHash, topEnd, titleEnd, factsEnd, underFacts }: DemoCommitViewProps) {
  const { tabs } = DemoSettings.useDemoSettings().switches();
  // The arrows, so a step to the newest or oldest commit, which turns off the arrow just
  // pressed, hands the focus to the other one rather than drop it.
  const newerArrow = useRef<HTMLButtonElement>(null);
  const olderArrow = useRef<HTMLButtonElement>(null);
  const short = SampleCommits.short(commit);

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

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    event.preventDefault();
    onBack();
  }

  return (
    <div onKeyDown={handleKeyDown} className="flex h-full animate-in flex-col fade-in-0 slide-in-from-right-4 duration-200 motion-reduce:animate-none">
      <header className={`flex shrink-0 items-center gap-1 pt-2.5 pb-1 pl-2 ${tabs ? 'pr-30' : 'pr-12'}`}>
        <IconButton ref={backArrow} label="Back to the artifacts" title="Back (Esc)" onClick={handleBack}>
          <ArrowLeft size={14} aria-hidden="true" />
        </IconButton>
        <div className="flex min-w-0 flex-1 items-center">
          {topHash ? (
            <>
              <WholeWords>Commit</WholeWords>
              <Fragment key={commit.sha}>{topHash}</Fragment>
            </>
          ) : (
            <WholeWords>
              Commit <span className="font-mono">{short}</span>
            </WholeWords>
          )}
        </div>
        <IconButton ref={newerArrow} label="Newer commit" title="Newer commit" disabled={!onNewer} onClick={handleNewer}>
          <ChevronUp size={14} aria-hidden="true" />
        </IconButton>
        <IconButton ref={olderArrow} label="Older commit" title="Older commit" disabled={!onOlder} onClick={handleOlder}>
          <ChevronDown size={14} aria-hidden="true" />
        </IconButton>
        <Fragment key={commit.sha}>{topEnd}</Fragment>
      </header>
      <div
        key={commit.sha}
        className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pt-2 pb-5 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]"
      >
        <div className="flex flex-col gap-1.5">
          <div className="flex items-start gap-2">
            <h2 className="min-w-0 flex-1 text-subtitle wrap-break-word text-foreground">{CommitMessage.title(commit.message)}</h2>
            {titleEnd ? <div className="-my-px -mr-[5px] flex shrink-0">{titleEnd}</div> : null}
          </div>
          <div className="flex items-center gap-3">
            <p className="flex min-w-0 flex-1 text-caption text-muted-foreground">
              {topHash ? null : (
                <span className="shrink-0 whitespace-pre">
                  <span className="font-mono">{short}</span>
                  {' · '}
                </span>
              )}
              <span className="min-w-0 truncate font-mono">{commit.branch}</span>
              <span className="shrink-0 whitespace-pre tabular-nums">
                {' · '}
                {ChatTime.format(commit.madeAt)}
              </span>
            </p>
            {factsEnd ? <div className="-my-1 -mr-[5px] flex shrink-0 items-center">{factsEnd}</div> : null}
          </div>
          {underFacts}
        </div>
        <hr className="border-divider" />
        <CommitBody body={CommitMessage.body(commit.message)} />
      </div>
    </div>
  );
}
