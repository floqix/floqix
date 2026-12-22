import { ArrowUp, Github } from '@mynaui/icons-react';
import { CopyButton } from '@/components/common/copy-button/CopyButton';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import type { DemoCommit } from '../lib/interfaces/DemoCommit';
import type { Playback } from '../lib/playback';
import { SampleSession } from '../lib/sampleSession';
import { CommitChanges } from './CommitChanges';
import { CommitLine } from './CommitLine';
import { CommitSection } from './CommitSection';
import { PanelDemo } from './panel-demo/PanelDemo';

// Option E: the line stays as it is today, and GitHub waits in the commit's own view,
// which a click on the line opens, as viewing a commit on this computer will: where the
// commit is, on GitHub or not pushed yet, and on which branch; what it changed; and once
// it's pushed, Open on GitHub and Copy link, as the pull request's card has them.
export function CommitDetailsDemo() {
  return (
    <PanelDemo
      list={CommitDetailsList}
      hint="Click a commit to open it, as viewing it on this computer will, with Open on GitHub once it's pushed."
    />
  );
}

// The commits (commits, the newest first), each opening onto its view; each lights up
// as playback moves to the step it arrives or is pushed at.
interface CommitDetailsListProps {
  commits: DemoCommit[];
  playback: Playback;
  onOpen: (address: string) => void;
}

function CommitDetailsList({ commits, playback, onOpen }: CommitDetailsListProps) {
  return (
    <CommitSection title="Commits" count={commits.length}>
      {commits.map((commit) => (
        <li key={commit.sha}>
          <CommitLine
            commit={commit}
            glow={playback.isFresh(commit.sha)}
            step={playback.stepShown()}
            actions={<CopyButton text={commit.sha} label="Copy hash" />}
            view={<CommitView commit={commit} onOpen={onOpen} />}
          />
        </li>
      ))}
    </CommitSection>
  );
}

// A commit's own view (commit), under its line: where it is, with the mark of where,
// and its branch; what it changed (see CommitChanges); and once it's pushed, Open on
// GitHub, which in the demos only says what it would open (onOpen), and a button that
// copies the address.
//
// Its look: an 11px grey line with a 12px mark and the branch in the mono font, the
// files under it, then the app's small grey button with the chat's quiet copy button,
// as on the pull request's card.
interface CommitViewProps {
  commit: DemoCommit;
  onOpen: (address: string) => void;
}

function CommitView({ commit, onOpen }: CommitViewProps) {
  const address = SampleSession.commitAddress(commit.sha);
  const Mark = commit.pushed ? Github : ArrowUp;

  function handleOpen() {
    onOpen(address);
  }

  return (
    <>
      <p className="flex min-w-0 items-center gap-1.5 text-caption text-muted-foreground">
        <Mark size={12} aria-hidden="true" className="shrink-0" />
        <span className="shrink-0">{commit.pushed ? 'On GitHub' : 'Not pushed yet'}</span>
        <span aria-hidden="true">·</span>
        <span className="truncate font-mono">{commit.branch}</span>
      </p>
      <CommitChanges files={commit.files} />
      {commit.pushed ? (
        <div className="flex items-center gap-1">
          <button type="button" onClick={handleOpen} className={DIALOG_BUTTONS_SMALL.secondary}>
            Open on GitHub
          </button>
          <CopyButton text={address} label="Copy link" />
        </div>
      ) : null}
    </>
  );
}
