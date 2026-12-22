import { CopyButton } from '@/components/common/copy-button/CopyButton';
import type { DemoCommit } from '../lib/interfaces/DemoCommit';
import type { Playback } from '../lib/playback';
import { SampleSession } from '../lib/sampleSession';
import { CommitLine } from './CommitLine';
import { CommitSection } from './CommitSection';
import { Hint } from './Hint';
import { PanelDemo } from './panel-demo/PanelDemo';

// Option A: once a commit is pushed, its hash is a link that opens it on GitHub, in the
// blue and underline of the app's links, as GitHub and Slack link a commit by its hash.
// Until then the hash stays grey, as it is today. A click anywhere else on the line
// opens the commit on this computer, and Copy hash stays at its end.
export function HashLinkDemo() {
  return (
    <PanelDemo
      list={HashLinkList}
      hint="Click a commit to see what it changed, as viewing it on this computer will. Click a blue hash to open the commit on GitHub."
    />
  );
}

// The commits (commits, the newest first), each with its hash a link once it's pushed;
// each lights up as playback moves to the step it arrives or is pushed at.
interface HashLinkListProps {
  commits: DemoCommit[];
  playback: Playback;
  onOpen: (address: string) => void;
}

function HashLinkList({ commits, playback, onOpen }: HashLinkListProps) {
  return (
    <CommitSection title="Commits" count={commits.length}>
      {commits.map((commit) => (
        <li key={commit.sha}>
          <CommitLine
            commit={commit}
            glow={playback.isFresh(commit.sha)}
            step={playback.stepShown()}
            hash={commit.pushed ? <HashLink sha={commit.sha} onOpen={onOpen} /> : undefined}
            actions={<CopyButton text={commit.sha} label="Copy hash" />}
          />
        </li>
      ))}
    </CommitSection>
  );
}

// A pushed commit's hash (sha) as a link that opens the commit on GitHub, which in the
// demos only says what it would open (onOpen). Its tooltip says what it does.
//
// Its look: the 11px mono font in the app's link blue, underlined at 45%, both
// darkening while pointed at or reached with the keyboard.
interface HashLinkProps {
  sha: string;
  onOpen: (address: string) => void;
}

function HashLink({ sha, onOpen }: HashLinkProps) {
  function handleClick() {
    onOpen(SampleSession.commitAddress(sha));
  }

  return (
    <Hint text="Open on GitHub">
      <button
        type="button"
        onClick={handleClick}
        className="cursor-pointer font-mono text-caption text-link underline decoration-link-underline underline-offset-2 outline-none hover:text-link-hover hover:decoration-link-hover-underline focus-visible:text-link-hover focus-visible:decoration-link-hover-underline"
      >
        {sha}
      </button>
    </Hint>
  );
}
