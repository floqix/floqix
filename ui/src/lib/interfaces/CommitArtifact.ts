// A commit Claude made in a chat, as it reported it (see ArtifactServer in
// src/components/claude-input/lib/tab-claude/artifactServer.main.ts): its hash (sha), in
// lower case, in full or cut short, as git printed it; and when Claude said, the first
// line of its message (title), the branch it's on, and the repository's folder (folder),
// as a whole path, when it isn't the folder the chat works in.
export interface CommitArtifact {
  kind: 'commit';
  sha: string;
  title?: string;
  branch?: string;
  folder?: string;
}
