import { ArrowUp } from '@mynaui/icons-react';
import { CopyButton } from '@/components/common/copy-button/CopyButton';
import type { DemoCommit } from '../lib/interfaces/DemoCommit';
import type { Playback } from '../lib/playback';
import { SampleSession } from '../lib/sampleSession';
import { CommitLine } from './CommitLine';
import { CommitSection } from './CommitSection';
import { GitHubButton } from './GitHubButton';
import { Hint } from './Hint';
import { PanelDemo } from './panel-demo/PanelDemo';

// Option B: an arrow after the title of each commit that isn't pushed yet, as GitHub
// Desktop marks one, and once it's pushed, a button with GitHub's mark beside Copy hash,
// which opens it there, showing while you point at the line, as a commit's actions show
// on its line in VS Code. A click anywhere else on the line opens the commit on this
// computer.
export function RowButtonDemo() {
  return (
    <PanelDemo
      list={RowButtonList}
      hint="Click a commit to see what it changed, as viewing it on this computer will. Point at a pushed commit for its GitHub button."
    />
  );
}

// The commits (commits, the newest first), each with the arrow until it's pushed and
// the GitHub button from then on; each lights up as playback moves to the step it
// arrives or is pushed at.
interface RowButtonListProps {
  commits: DemoCommit[];
  playback: Playback;
  onOpen: (address: string) => void;
}

function RowButtonList({ commits, playback, onOpen }: RowButtonListProps) {
  return (
    <CommitSection title="Commits" count={commits.length}>
      {commits.map((commit) => (
        <li key={commit.sha}>
          <CommitLine
            commit={commit}
            glow={playback.isFresh(commit.sha)}
            step={playback.stepShown()}
            marker={commit.pushed ? undefined : <NotPushedArrow />}
            actions={
              <>
                <CopyButton text={commit.sha} label="Copy hash" />
                {commit.pushed ? (
                  <GitHubButton address={SampleSession.commitAddress(commit.sha)} label="Open on GitHub" onOpen={onOpen} />
                ) : (
                  // Keeps the times in a column, where the button would be.
                  <span aria-hidden="true" className="size-7 shrink-0" />
                )}
              </>
            }
          />
        </li>
      ))}
    </CommitSection>
  );
}

// The arrow on a commit that isn't pushed yet, as GitHub Desktop draws one, which says
// so while you point at it, and to screen readers.
//
// Its look: Myna's 14px up arrow in grey.
function NotPushedArrow() {
  return (
    <Hint text="Not pushed yet">
      <span role="img" aria-label="Not pushed yet" className="flex text-muted-foreground">
        <ArrowUp size={14} aria-hidden="true" />
      </span>
    </Hint>
  );
}
