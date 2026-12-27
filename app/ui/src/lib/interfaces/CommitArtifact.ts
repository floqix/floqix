import type { Artifact } from './Artifact.ts';

// A commit Claude made in a session, as it reported it (see ReportArtifactTool in
// src/lib/app-mcp-server/): its hash (sha), in lower case, in full or abbreviated, as git
// printed it; and when Claude said, the first line of its message (title), the branch
// it's on, and the repository's folder (folder), as an absolute path, when it isn't the
// folder the chat works in.
export interface CommitArtifact extends Artifact {
  kind: 'commit';
  sha: string;
  title?: string;
  branch?: string;
  folder?: string;
}
