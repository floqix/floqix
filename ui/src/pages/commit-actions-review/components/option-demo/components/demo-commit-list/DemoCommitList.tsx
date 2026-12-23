import { PullRequestCard } from '@/components/claude-input/components/chat-side-panel/components/artifact-list/components/PullRequestCard';
import { DemoSettings } from '@/pages/commit-actions-review/lib/demoSettings';
import { SampleCommits } from '@/pages/commit-actions-review/lib/sampleCommits';
import { DemoCommitRow } from './components/DemoCommitRow';

// The side panel's list, as the app draws it (see ArtifactList), where an open commit's
// back arrow goes: its title, Artifacts, with what Claude made counted under it, then the
// sample session's pull request on its card and its commits on their lines. A click on a
// line hands its commit's hash to onOpen; lineRef gives the ref for each commit's line,
// by its hash.
interface DemoCommitListProps {
  lineRef: (sha: string) => (line: HTMLButtonElement | null) => void;
  onOpen: (sha: string) => void;
}

export function DemoCommitList({ lineRef, onOpen }: DemoCommitListProps) {
  const { tabs } = DemoSettings.useDemoSettings().switches();
  const commits = SampleCommits.COMMITS;

  return (
    <div className="flex h-full animate-in flex-col fade-in-0 slide-in-from-left-4 duration-200 motion-reduce:animate-none">
      <header className={`flex shrink-0 flex-col pt-2.5 pb-3 pl-4 ${tabs ? 'pr-30' : 'pr-12'}`}>
        <h2 className="text-subtitle text-foreground">Artifacts</h2>
        <p className="text-small text-muted-foreground tabular-nums">{commits.length} commits · 1 pull request</p>
      </header>
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-2 pb-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        <section className="flex flex-col gap-1.5 px-2">
          <h3 className="text-small font-medium text-muted-foreground">Pull request</h3>
          <PullRequestCard pullRequest={SampleCommits.PULL_REQUEST} commits={commits.length} arrived={false} />
        </section>
        <section className="flex flex-col gap-1">
          <h3 className="px-2 text-small font-medium text-muted-foreground">
            Commits <span className="tabular-nums">{commits.length}</span>
          </h3>
          <ul className="flex flex-col">
            {commits.map((commit) => (
              <li key={commit.sha}>
                <DemoCommitRow commit={commit} lineRef={lineRef(commit.sha)} onOpen={onOpen} />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
