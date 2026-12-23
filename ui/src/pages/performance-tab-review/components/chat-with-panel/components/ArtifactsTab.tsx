import { useState } from 'react';
import { PullRequestCard } from '@/components/claude-input/components/chat-side-panel/components/artifact-list/components/PullRequestCard';
import { CommitRow } from '@/components/claude-input/components/chat-side-panel/components/artifact-list/components/commit-row/CommitRow';

// What the Artifacts tab shows in every demo: what Claude made in the made-up chat, drawn
// with the side panel's own pull request card and commit lines, laid out as ArtifactList
// lays them out, under the line that counts them, which now opens the tab, as the tabs
// took the panel's title. The commits are given a host, so their lines ask git nothing,
// and their links lead nowhere real.
export function ArtifactsTab() {
  const [now] = useState(() => Date.now());
  const minutesAgo = (minutes: number) => now - minutes * 60_000;
  const pullRequest = {
    kind: 'pull_request' as const,
    url: 'https://github.com/example/uploads/pull/42',
    number: 42,
    title: 'Retry uploads only after the socket closes',
    branch: 'fix-upload-race',
    base: 'main',
    reportedAt: minutesAgo(6),
  };
  const commits = [
    { kind: 'commit' as const, sha: '9c41e07d2b', title: 'Share the fixtures between the upload tests', branch: 'fix-upload-race', reportedAt: minutesAgo(8) },
    { kind: 'commit' as const, sha: '5be2a91f40', title: 'Retry an upload only after its socket has closed', branch: 'fix-upload-race', reportedAt: minutesAgo(19) },
    { kind: 'commit' as const, sha: 'e07d3c8a15', title: 'Add a test for the upload race', branch: 'fix-upload-race', reportedAt: minutesAgo(23) },
  ];

  function ignoreLine() {}
  function ignoreOpen() {}

  return (
    <div className="flex h-full flex-col">
      <p className="shrink-0 px-4 pb-3 text-small text-muted-foreground">3 commits · 1 pull request</p>
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-2 pb-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        <section className="flex flex-col gap-1.5 px-2">
          <h3 className="text-small font-medium text-muted-foreground">Pull request</h3>
          <PullRequestCard pullRequest={pullRequest} commits={commits.length} arrived={false} />
        </section>
        <section className="flex flex-col gap-1">
          <h3 className="px-2 text-small font-medium text-muted-foreground">
            Commits <span className="tabular-nums">{commits.length}</span>
          </h3>
          <ul className="flex flex-col">
            {commits.map((commit) => (
              <li key={commit.sha}>
                <CommitRow commit={commit} folders={[]} host="example" arrived={false} lineRef={ignoreLine} onOpen={ignoreOpen} />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
