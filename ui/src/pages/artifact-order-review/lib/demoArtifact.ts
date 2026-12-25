// An artifact in the review's demos, with what each option shows of it: what it is (kind),
// its title, when Claude made it (createdAt) and, for a preview that Claude has changed
// since, when (editedAt), both Date.now() times; and its other line, such as a preview's
// file or a pull request's branches (detail). arrived is whether it came while the demo
// was open, so it lights up.
export interface DemoArtifact {
  id: string;
  kind: 'preview' | 'pull_request' | 'commit';
  title: string;
  detail: string;
  createdAt: number;
  editedAt?: number;
  arrived?: boolean;
}
