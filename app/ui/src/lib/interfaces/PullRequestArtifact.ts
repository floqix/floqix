import type { Artifact } from './Artifact.ts';

// A pull request Claude opened in a chat, as it reported it (see ReportArtifactTool in
// src/lib/app-mcp-server/): its URL (url), and its number, read from the URL (number),
// when the URL has one, as GitHub's, GitLab's and Bitbucket's do; and when Claude said,
// its title, the branch it merges from (branch) and into (base), whether it's a draft,
// and the repository's folder (folder), as an absolute path, when it isn't the folder the
// chat works in.
export interface PullRequestArtifact extends Artifact {
  kind: 'pull_request';
  url: string;
  number?: number;
  title?: string;
  branch?: string;
  base?: string;
  draft?: boolean;
  folder?: string;
}
