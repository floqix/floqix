import { Github } from '@mynaui/icons-react';
import { CopyButton } from '@/components/common/copy-button/CopyButton';
import type { DemoCommit } from '../lib/interfaces/DemoCommit';
import type { Playback } from '../lib/playback';
import { SampleSession } from '../lib/sampleSession';
import { CommitLine } from './CommitLine';
import { CommitSection } from './CommitSection';
import { GitHubButton } from './GitHubButton';
import { PanelDemo } from './panel-demo/PanelDemo';

// Option D: the commits in two parts, Not pushed and then On GitHub, whose caption ends
// in the branch, which opens its commits on GitHub. Pointing at a commit on GitHub shows
// GitHub's mark beside Copy hash, which opens it there. As Claude pushes, its commits
// move from one part to the other, as Magit lists what's not pushed apart. A click
// anywhere else on a line opens the commit on this computer.
export function PushGroupsDemo() {
  return (
    <PanelDemo
      list={PushGroupsList}
      hint="Click a commit to see what it changed, as viewing it on this computer will. Open the branch from On GitHub's caption, or point at a commit there for its GitHub button."
    />
  );
}

// The commits (commits, the newest first) in their two parts, each shown only while it
// has any; each lights up as playback moves to the step it arrives or is pushed at.
interface PushGroupsListProps {
  commits: DemoCommit[];
  playback: Playback;
  onOpen: (address: string) => void;
}

function PushGroupsList({ commits, playback, onOpen }: PushGroupsListProps) {
  const notPushed = commits.filter((commit) => !commit.pushed);
  const pushed = commits.filter((commit) => commit.pushed);

  return (
    <div className="flex flex-col gap-4">
      {notPushed.length > 0 ? (
        <CommitSection title="Not pushed" count={notPushed.length}>
          {notPushed.map((commit) => (
            <li key={commit.sha}>
              <CommitLine
                commit={commit}
                glow={playback.isFresh(commit.sha)}
                step={playback.stepShown()}
                actions={<CopyButton text={commit.sha} label="Copy hash" />}
              />
            </li>
          ))}
        </CommitSection>
      ) : null}
      {pushed.length > 0 ? (
        <CommitSection title="On GitHub" count={pushed.length} aside={<BranchLink branch={SampleSession.BRANCH} onOpen={onOpen} />}>
          {pushed.map((commit) => (
            <li key={commit.sha}>
              <CommitLine
                commit={commit}
                glow={playback.isFresh(commit.sha)}
                step={playback.stepShown()}
                actions={
                  <>
                    <CopyButton text={commit.sha} label="Copy hash" />
                    <GitHubButton address={SampleSession.commitAddress(commit.sha)} label="Open on GitHub" onOpen={onOpen} />
                  </>
                }
              />
            </li>
          ))}
        </CommitSection>
      ) : null}
    </div>
  );
}

// The branch the commits on GitHub are on (branch), at the end of their caption, which
// opens the branch's commits on GitHub, which in the demos only says what it would open
// (onOpen).
//
// Its look: GitHub's 12px mark and the branch's name in the 11px mono font, in grey,
// turning near-black while pointed at or reached with the keyboard.
interface BranchLinkProps {
  branch: string;
  onOpen: (address: string) => void;
}

function BranchLink({ branch, onOpen }: BranchLinkProps) {
  function handleClick() {
    onOpen(SampleSession.branchAddress(branch));
  }

  return (
    <button
      type="button"
      aria-label={`Open ${branch}'s commits on GitHub`}
      onClick={handleClick}
      className="flex min-w-0 cursor-pointer items-center gap-1 text-muted-foreground outline-none hover:text-foreground focus-visible:text-foreground"
    >
      <Github size={12} aria-hidden="true" className="shrink-0" />
      <span className="truncate font-mono text-caption">{branch}</span>
    </button>
  );
}
