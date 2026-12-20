// Something that happened to what Claude made in the demos' session (see SampleSession),
// for a history of it: a commit, with its short hash (sha); a push; the pull request
// opened; its checks failing or all passing; or its merge (kind). text says what
// happened, and time when; id names it.
export interface DemoEvent {
  id: string;
  kind: 'commit' | 'push' | 'opened' | 'failed' | 'passed' | 'merged';
  text: string;
  sha?: string;
  time: string;
}
