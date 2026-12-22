// A pull request Claude opened in a chat, as it reported it (see ArtifactServer in
// src/components/claude-input/lib/tab-claude/artifactServer.main.ts): its web address
// (url), and its number, read from the address (number), when the address has one, as
// GitHub's, GitLab's and Bitbucket's do; and when Claude said, its title, the branch it
// merges from (branch) and into (base), whether it's a draft, and the repository's folder
// (folder), as a whole path, when it isn't the folder the chat works in.
export interface PullRequestArtifact {
  kind: 'pull_request';
  url: string;
  number?: number;
  title?: string;
  branch?: string;
  base?: string;
  draft?: boolean;
  folder?: string;
}
