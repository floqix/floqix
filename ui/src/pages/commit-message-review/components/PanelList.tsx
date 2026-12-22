import type { ReactNode } from 'react';
import { PullRequestCard } from '@/components/claude-input/components/chat-side-panel/components/artifact-list/components/PullRequestCard';
import { SampleCommits } from '../lib/sampleCommits';

// The side panel's list in the demos, as the app draws it (see ArtifactList): its title,
// Artifacts, with what Claude made counted under it; then, scrolling on its own, the
// sample session's pull request on its card, and the commits under it, as the option
// draws them (children), under their caption with how many there are.
//
// Its look: the title 15px semibold over a 12px grey line, 16px in and clear of the
// panel's button; each kind under a 12px medium grey caption, the two 20px apart, with a
// thin scrollbar.
interface PanelListProps {
  children: ReactNode;
}

export function PanelList({ children }: PanelListProps) {
  const commits = SampleCommits.COMMITS.length;

  return (
    <>
      <header className="flex shrink-0 flex-col pt-2.5 pr-12 pb-3 pl-4">
        <h2 className="text-subtitle text-foreground">Artifacts</h2>
        <p className="text-small text-muted-foreground tabular-nums">{commits} commits · 1 pull request</p>
      </header>
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-2 pb-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        <section className="flex flex-col gap-1.5 px-2">
          <h3 className="text-small font-medium text-muted-foreground">Pull request</h3>
          <PullRequestCard pullRequest={SampleCommits.PULL_REQUEST} commits={commits} arrived={false} />
        </section>
        <section className="flex flex-col gap-1">
          <h3 className="px-2 text-small font-medium text-muted-foreground">
            Commits <span className="tabular-nums">{commits}</span>
          </h3>
          {children}
        </section>
      </div>
    </>
  );
}
