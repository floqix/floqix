import { GitCommit } from '@mynaui/icons-react';
import { CopyButton } from '@/components/common/copy-button/CopyButton';
import type { DemoCommit } from '../lib/interfaces/DemoCommit';
import type { Playback } from '../lib/playback';
import { SampleSession } from '../lib/sampleSession';
import { CommitLine } from './CommitLine';
import { CommitSection } from './CommitSection';
import { GitHubButton } from './GitHubButton';
import { Hint } from './Hint';
import { PanelDemo } from './panel-demo/PanelDemo';

// Option C: a mark at the start of each commit that says where it is: git's mark for a
// commit, in light grey, while it's only on this computer, and GitHub's mark once it's
// pushed, which opens it there. Each says what it means while you point at it. A click
// anywhere else on the line opens the commit on this computer.
export function WhereMarkDemo() {
  return (
    <PanelDemo
      list={WhereMarkList}
      hint="Click a commit to see what it changed, as viewing it on this computer will. Click GitHub's mark at a commit's start to open it there."
    />
  );
}

// The commits (commits, the newest first), each with its mark; each lights up as
// playback moves to the step it arrives or is pushed at.
interface WhereMarkListProps {
  commits: DemoCommit[];
  playback: Playback;
  onOpen: (address: string) => void;
}

function WhereMarkList({ commits, playback, onOpen }: WhereMarkListProps) {
  return (
    <CommitSection title="Commits" count={commits.length}>
      {commits.map((commit) => (
        <li key={commit.sha}>
          <CommitLine
            commit={commit}
            glow={playback.isFresh(commit.sha)}
            step={playback.stepShown()}
            lead={
              commit.pushed ? (
                <GitHubButton address={SampleSession.commitAddress(commit.sha)} label="On GitHub: open it there" onOpen={onOpen} />
              ) : (
                <LocalMark />
              )
            }
            actions={<CopyButton text={commit.sha} label="Copy hash" />}
          />
        </li>
      ))}
    </CommitSection>
  );
}

// The mark of a commit that's only on this computer, git's mark for a commit, which says
// it isn't pushed yet while you point at it, and to screen readers.
//
// Its look: Myna's 14px commit icon in light grey, in a 28px square, as wide as the
// GitHub button that takes its place once the commit is pushed.
function LocalMark() {
  return (
    <Hint text="Not pushed yet">
      <span role="img" aria-label="Not pushed yet" className="flex size-7 items-center justify-center text-passive">
        <GitCommit size={14} aria-hidden="true" />
      </span>
    </Hint>
  );
}
